import os

os.environ.setdefault("DATABASE_URL", "postgresql+psycopg://sazzad@127.0.0.1:5432/eurohat_test")

from fastapi.testclient import TestClient
from sqlalchemy import text

from app.core.config import get_settings
from app.db.base import Base
from app.db.session import engine
from app.main import app

get_settings.cache_clear()


def setup_module() -> None:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def teardown_module() -> None:
    with engine.begin() as conn:
        conn.execute(text("DROP SCHEMA public CASCADE"))
        conn.execute(text("CREATE SCHEMA public"))


def test_health_and_quote_flow() -> None:
    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200

        register = client.post(
            "/api/auth/register",
            json={
                "email": "farhana@example.com",
                "password": "Demo1234!",
                "full_name": "Farhana Islam",
                "phone": "+8801711000000",
                "address_line": "Banani 11",
                "city": "Dhaka",
                "district": "Dhaka",
                "postal_code": "1213",
            },
        )
        assert register.status_code == 200, register.text
        customer_token = register.json()["access_token"]
        customer_headers = {"Authorization": f"Bearer {customer_token}"}

        created = client.post(
            "/api/requests",
            headers=customer_headers,
            json={
                "product_url": "https://www.otto.de/p/sample-product",
                "quantity": 1,
                "estimated_weight_kg": "0.7",
                "listed_price": "80.00",
                "product_title": "Sample EU jacket",
                "customer_notes": "Size M",
            },
        )
        assert created.status_code == 200, created.text
        request_id = created.json()["id"]

        admin_login = client.post(
            "/api/auth/login", json={"email": "tina.r@example.net", "password": "Admin123!"}
        )
        assert admin_login.status_code == 200, admin_login.text
        admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

        quote = client.post(
            f"/api/admin/requests/{request_id}/quotes",
            headers=admin_headers,
            json={
                "product_title": "Sample EU jacket",
                "product_cost_eur": "80.00",
                "quantity": 1,
                "weight_kg": "0.7",
                "duty_percent": "25",
                "store_name": "OTTO",
                "store_country": "Germany",
            },
        )
        assert quote.status_code == 200, quote.text
        quote_id = quote.json()["id"]
        assert float(quote.json()["total_bdt"]) > 0

        accepted = client.post(f"/api/quotes/{quote_id}/accept", headers=customer_headers)
        assert accepted.status_code == 200, accepted.text
        order_id = accepted.json()["id"]

        paid = client.post(
            f"/api/orders/{order_id}/pay",
            headers=customer_headers,
            json={"payment_method": "bkash"},
        )
        assert paid.status_code == 200, paid.text
        assert paid.json()["payment_status"] == "paid"

        purchased = client.patch(
            f"/api/admin/orders/{order_id}",
            headers=admin_headers,
            json={"fulfillment_status": "purchased", "purchase_reference": "OTTO-123"},
        )
        assert purchased.status_code == 200, purchased.text

        batch = client.post("/api/admin/batches", headers=admin_headers, json={"origin_hub": "Berlin"})
        assert batch.status_code == 200, batch.text
        attached = client.post(
            f"/api/admin/batches/{batch.json()['id']}/orders",
            headers=admin_headers,
            json={"order_ids": [order_id]},
        )
        assert attached.status_code == 200, attached.text
        shipped = client.patch(
            f"/api/admin/batches/{batch.json()['id']}",
            headers=admin_headers,
            json={"status": "departed_eu", "tracking_number": "LH-BD-1001"},
        )
        assert shipped.status_code == 200
        tracked = client.get(f"/api/orders/{order_id}", headers=customer_headers)
        assert tracked.json()["fulfillment_status"] == "shipped"

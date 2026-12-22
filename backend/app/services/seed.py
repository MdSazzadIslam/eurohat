from datetime import UTC, datetime, timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models import (
    BatchStatus,
    FulfillmentStatus,
    Order,
    PaymentStatus,
    PricingSettings,
    ProductRequest,
    Quote,
    QuoteStatus,
    RequestStatus,
    SequenceCounter,
    ShipmentBatch,
    User,
    UserRole,
)
from app.services.catalog import get_pricing
from app.services.pricing import PricingInput, calculate_landed_price

DEMO_CUSTOMERS = (
    {
        "email": "sazzad@example.com",
        "legacy_email": "xena.w@example.org",
        "name": "Sazzad Ahmed",
        "phone": "+8801711223344",
        "address_line": "House 12, Road 7, Dhanmondi",
        "city": "Dhaka",
        "district": "Dhaka",
        "postal_code": "1209",
    },
    {
        "email": "shakil@example.com",
        "legacy_email": "raj.g@example.com",
        "name": "Shakil Rahman",
        "phone": "+8801811556677",
        "address_line": "Flat 4B, Nasirabad Housing",
        "city": "Chattogram",
        "district": "Chattogram",
        "postal_code": "4000",
    },
    {
        "email": "sumon@example.com",
        "legacy_email": "",
        "name": "Sumon Hossain",
        "phone": "+8801911887766",
        "address_line": "House 8, Road 3, Uttara",
        "city": "Dhaka",
        "district": "Dhaka",
        "postal_code": "1230",
    },
)


def _rename_legacy_email(db: Session, legacy_email: str, email: str) -> None:
    if not legacy_email:
        return
    current = db.scalar(select(User).where(User.email == email))
    legacy = db.scalar(select(User).where(User.email == legacy_email))
    if legacy and current is None:
        legacy.email = email
        db.flush()


def _user(db: Session, email: str, password: str, name: str, role: UserRole, **extra: str) -> User:
    user = db.scalar(select(User).where(User.email == email))
    if user:
        user.full_name = name
        user.phone = extra.get("phone", user.phone)
        user.address_line = extra.get("address_line", user.address_line)
        user.city = extra.get("city", user.city)
        user.district = extra.get("district", user.district)
        user.postal_code = extra.get("postal_code", user.postal_code)
        db.flush()
        return user
    user = User(
        email=email,
        password_hash=hash_password(password),
        full_name=name,
        role=role,
        phone=extra.get("phone", ""),
        address_line=extra.get("address_line", ""),
        city=extra.get("city", "Dhaka"),
        district=extra.get("district", "Dhaka"),
        postal_code=extra.get("postal_code", ""),
    )
    db.add(user)
    db.flush()
    return user


def _quote_from_price(db: Session, request: ProductRequest, admin: User, cost: Decimal, duty: Decimal) -> Quote:
    settings = get_pricing(db)
    priced = calculate_landed_price(
        PricingInput(
            product_cost_eur=cost,
            quantity=request.quantity,
            weight_kg=request.estimated_weight_kg,
            markup_percent=settings.markup_percent,
            sourcing_fee_eur=settings.sourcing_fee_eur,
            fx_eur_bdt=settings.fx_eur_bdt,
            duty_percent=duty,
            vat_percent=settings.vat_percent,
            intl_shipping_per_kg_eur=settings.intl_shipping_per_kg_eur,
            min_intl_shipping_eur=settings.min_intl_shipping_eur,
            local_delivery_bdt=settings.local_delivery_bdt,
        )
    )
    quote = Quote(
        request_id=request.id,
        created_by_id=admin.id,
        product_cost_eur=priced.product_cost_eur,
        markup_eur=priced.markup_eur,
        sourcing_fee_eur=priced.sourcing_fee_eur,
        intl_shipping_eur=priced.intl_shipping_eur,
        fx_eur_bdt=priced.fx_eur_bdt,
        product_bdt=priced.product_bdt,
        markup_bdt=priced.markup_bdt,
        sourcing_fee_bdt=priced.sourcing_fee_bdt,
        intl_shipping_bdt=priced.intl_shipping_bdt,
        duty_bdt=priced.duty_bdt,
        vat_bdt=priced.vat_bdt,
        local_delivery_bdt=priced.local_delivery_bdt,
        total_bdt=priced.total_bdt,
        markup_percent=priced.markup_percent,
        duty_percent=priced.duty_percent,
        vat_percent=priced.vat_percent,
        weight_kg=priced.weight_kg,
        quantity=priced.quantity,
        admin_notes="Includes consolidated EU-BD freight and estimated Bangladesh duty.",
        status=QuoteStatus.sent,
        valid_until=datetime.now(UTC) + timedelta(hours=settings.quote_validity_hours),
    )
    db.add(quote)
    db.flush()
    return quote


def seed(db: Session) -> None:
    settings = get_settings()
    if db.get(PricingSettings, 1) is None:
        db.add(PricingSettings(id=1))
        db.flush()

    admin = _user(db, settings.admin_email, settings.admin_password, "EuroHat Ops", UserRole.admin, phone="+8801700000000")
    customers: dict[str, User] = {}
    for demo in DEMO_CUSTOMERS:
        _rename_legacy_email(db, demo["legacy_email"], demo["email"])
        customers[demo["email"]] = _user(
            db,
            demo["email"],
            "Demo1234!",
            demo["name"],
            UserRole.customer,
            phone=demo["phone"],
            address_line=demo["address_line"],
            city=demo["city"],
            district=demo["district"],
            postal_code=demo["postal_code"],
        )
    sazzad = customers["sazzad@example.com"]
    shakil = customers["shakil@example.com"]

    for customer in customers.values():
        for order in db.scalars(select(Order).where(Order.customer_id == customer.id)):
            order.shipping_name = customer.full_name
            order.shipping_phone = customer.phone
            order.shipping_address = customer.address_line
            order.shipping_city = customer.city
            order.shipping_district = customer.district
            order.shipping_postal_code = customer.postal_code

    if db.scalar(select(ProductRequest).limit(1)):
        db.commit()
        return

    submitted = ProductRequest(
        customer_id=shakil.id,
        product_url="https://www.mediamarkt.de/de/product/_sony-wh-1000xm5-2741526.html",
        product_title="Sony WH-1000XM5 Wireless Headphones",
        store_name="MediaMarkt",
        store_country="Germany",
        listed_price=Decimal("299.00"),
        quantity=1,
        estimated_weight_kg=Decimal("0.800"),
        customer_notes="Black, EU plug accessories if included.",
        scrape_notes="Seeded demo request waiting for a landed quote.",
        status=RequestStatus.submitted,
    )
    quoted = ProductRequest(
        customer_id=sazzad.id,
        product_url="https://www.zalando.de/adidas-originals-samba-trainers",
        product_title="adidas Originals Samba OG",
        store_name="Zalando",
        store_country="Germany",
        listed_price=Decimal("110.00"),
        quantity=1,
        estimated_weight_kg=Decimal("1.100"),
        customer_notes="EU 38, white/black.",
        status=RequestStatus.quoted,
    )
    purchased = ProductRequest(
        customer_id=sazzad.id,
        product_url="https://www.apple.com/de/shop/buy-airpods/airpods-pro-2",
        product_title="AirPods Pro (2nd generation)",
        store_name="Apple",
        store_country="Germany",
        listed_price=Decimal("249.00"),
        quantity=1,
        estimated_weight_kg=Decimal("0.350"),
        status=RequestStatus.accepted,
    )
    db.add_all([submitted, quoted, purchased])
    db.flush()

    quote_open = _quote_from_price(db, quoted, admin, Decimal("110.00"), Decimal("25.00"))
    quote_paid = _quote_from_price(db, purchased, admin, Decimal("249.00"), Decimal("15.00"))
    quote_paid.status = QuoteStatus.accepted

    if db.scalar(select(SequenceCounter).where(SequenceCounter.name == "order-2026")) is None:
        db.add(SequenceCounter(name="order-2026", value=2))
    if db.scalar(select(SequenceCounter).where(SequenceCounter.name == "batch-2026")) is None:
        db.add(SequenceCounter(name="batch-2026", value=1))

    batch = ShipmentBatch(
        batch_code="EU-BD-2026-001",
        status=BatchStatus.collecting,
        origin_hub="Berlin",
        destination="Dhaka",
        notes="Weekly consolidated air freight.",
    )
    db.add(batch)
    db.flush()

    order = Order(
        order_number="EH-2026-0001",
        customer_id=sazzad.id,
        request_id=purchased.id,
        quote_id=quote_paid.id,
        batch_id=None,
        total_bdt=quote_paid.total_bdt,
        payment_status=PaymentStatus.paid,
        fulfillment_status=FulfillmentStatus.purchased,
        payment_method="bkash",
        shipping_name=sazzad.full_name,
        shipping_phone=sazzad.phone,
        shipping_address=sazzad.address_line,
        shipping_city=sazzad.city,
        shipping_district=sazzad.district,
        shipping_postal_code=sazzad.postal_code,
        purchase_reference="APPLE-DE-88421",
        confirmed_at=datetime.now(UTC),
        paid_at=datetime.now(UTC),
    )
    db.add(order)
    db.commit()
    _ = quote_open


def main() -> None:
    db = SessionLocal()
    try:
        seed(db)
        print("Seed complete. Admin: tina.r@example.net / Admin123!  Customer: sazzad@example.com / Demo1234!")
    finally:
        db.close()


if __name__ == "__main__":
    main()

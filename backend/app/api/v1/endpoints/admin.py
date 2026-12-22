from uuid import UUID

from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.api.deps import AdminUser, DbDep
from app.models import (
    FulfillmentStatus,
    Order,
    PricingSettings,
    ProductRequest,
    ShipmentBatch,
    User,
    UserRole,
)
from app.schemas import (
    AdminStats,
    BatchAddOrders,
    BatchCreate,
    BatchOut,
    BatchUpdate,
    LandedPriceOut,
    OrderOut,
    OrderStatusUpdate,
    PricingPublic,
    PricingUpdate,
    QuoteCreate,
    QuoteOut,
    QuotePreviewIn,
    RequestOut,
    UserOut,
)
from app.services.admin import admin_stats
from app.services.batches import add_orders_to_batch, create_batch, update_batch_status
from app.services.catalog import get_pricing
from app.services.orders import load_order
from app.services.pricing import calculate_landed_price
from app.services.requests import build_pricing_input, create_quote, load_request
from app.services.serializers import serialize_batch, serialize_order, serialize_request

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/stats", response_model=AdminStats)
def stats(admin: AdminUser, db: DbDep) -> dict:
    return admin_stats(db)


@router.get("/customers", response_model=list[UserOut])
def customers(admin: AdminUser, db: DbDep) -> list[User]:
    return list(db.scalars(select(User).where(User.role == UserRole.customer).order_by(User.created_at.desc())))


@router.get("/requests", response_model=list[RequestOut])
def requests(admin: AdminUser, db: DbDep) -> list[dict]:
    rows = db.scalars(
        select(ProductRequest)
        .options(selectinload(ProductRequest.quotes), selectinload(ProductRequest.customer))
        .order_by(ProductRequest.created_at.desc())
    ).all()
    return [serialize_request(row, include_customer=True) for row in rows]


@router.get("/requests/{request_id}", response_model=RequestOut)
def request_detail(request_id: UUID, admin: AdminUser, db: DbDep) -> dict:
    return serialize_request(load_request(db, request_id), include_customer=True)


@router.post("/quotes/preview", response_model=LandedPriceOut)
def preview_quote(payload: QuotePreviewIn, admin: AdminUser, db: DbDep) -> dict:
    return calculate_landed_price(build_pricing_input(db, payload)).as_dict()


@router.post("/requests/{request_id}/quotes", response_model=QuoteOut)
def quote_request(request_id: UUID, payload: QuoteCreate, admin: AdminUser, db: DbDep) -> QuoteOut:
    return create_quote(db, admin, request_id, payload)


@router.get("/orders", response_model=list[OrderOut])
def orders(admin: AdminUser, db: DbDep) -> list[dict]:
    rows = db.scalars(
        select(Order)
        .options(
            selectinload(Order.request).selectinload(ProductRequest.quotes),
            selectinload(Order.quote),
            selectinload(Order.batch).selectinload(ShipmentBatch.orders),
            selectinload(Order.customer),
        )
        .order_by(Order.created_at.desc())
    ).all()
    return [serialize_order(row, include_customer=True) for row in rows]


@router.get("/orders/{order_id}", response_model=OrderOut)
def order_detail(order_id: UUID, admin: AdminUser, db: DbDep) -> dict:
    return serialize_order(load_order(db, order_id), include_customer=True)


@router.patch("/orders/{order_id}", response_model=OrderOut)
def update_order(order_id: UUID, payload: OrderStatusUpdate, admin: AdminUser, db: DbDep) -> dict:
    order = load_order(db, order_id)
    if payload.fulfillment_status == FulfillmentStatus.cancelled:
        order.fulfillment_status = payload.fulfillment_status
    elif order.payment_status.value != "paid":
        raise HTTPException(status_code=400, detail="Order must be paid first")
    else:
        order.fulfillment_status = payload.fulfillment_status
    if payload.purchase_reference is not None:
        order.purchase_reference = payload.purchase_reference
    if payload.admin_notes is not None:
        order.admin_notes = payload.admin_notes
    db.commit()
    return serialize_order(load_order(db, order.id), include_customer=True)


@router.get("/batches", response_model=list[BatchOut])
def batches(admin: AdminUser, db: DbDep) -> list[dict]:
    rows = db.scalars(
        select(ShipmentBatch).options(selectinload(ShipmentBatch.orders)).order_by(ShipmentBatch.created_at.desc())
    ).all()
    return [serialize_batch(row) for row in rows]


@router.post("/batches", response_model=BatchOut)
def new_batch(payload: BatchCreate, admin: AdminUser, db: DbDep) -> dict:
    batch = create_batch(db, payload.origin_hub, payload.destination, payload.notes)
    batch.orders = []
    return serialize_batch(batch)


@router.get("/batches/{batch_id}")
def batch_detail(batch_id: UUID, admin: AdminUser, db: DbDep) -> dict:
    batch = db.scalar(
        select(ShipmentBatch)
        .options(
            selectinload(ShipmentBatch.orders).selectinload(Order.request).selectinload(ProductRequest.quotes),
            selectinload(ShipmentBatch.orders).selectinload(Order.quote),
            selectinload(ShipmentBatch.orders).selectinload(Order.customer),
            selectinload(ShipmentBatch.orders).selectinload(Order.batch),
        )
        .where(ShipmentBatch.id == batch_id)
    )
    if batch is None:
        raise HTTPException(status_code=404, detail="Batch not found")
    return {
        **serialize_batch(batch),
        "orders": [serialize_order(order, include_customer=True) for order in batch.orders],
    }


@router.post("/batches/{batch_id}/orders", response_model=BatchOut)
def attach_orders(batch_id: UUID, payload: BatchAddOrders, admin: AdminUser, db: DbDep) -> dict:
    batch = add_orders_to_batch(db, batch_id, payload.order_ids)
    return serialize_batch(batch)


@router.patch("/batches/{batch_id}", response_model=BatchOut)
def update_batch(batch_id: UUID, payload: BatchUpdate, admin: AdminUser, db: DbDep) -> dict:
    batch = db.scalar(
        select(ShipmentBatch).options(selectinload(ShipmentBatch.orders)).where(ShipmentBatch.id == batch_id)
    )
    if batch is None:
        raise HTTPException(status_code=404, detail="Batch not found")
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(batch, field, value)
    if payload.status is not None:
        update_batch_status(db, batch)
    db.commit()
    db.refresh(batch)
    batch = db.scalar(
        select(ShipmentBatch).options(selectinload(ShipmentBatch.orders)).where(ShipmentBatch.id == batch_id)
    )
    return serialize_batch(batch)


@router.get("/pricing", response_model=PricingPublic)
def pricing(admin: AdminUser, db: DbDep) -> PricingSettings:
    return get_pricing(db)


@router.put("/pricing", response_model=PricingPublic)
def update_pricing(payload: PricingUpdate, admin: AdminUser, db: DbDep) -> PricingSettings:
    settings = get_pricing(db)
    for field, value in payload.model_dump().items():
        setattr(settings, field, value)
    db.commit()
    db.refresh(settings)
    return settings

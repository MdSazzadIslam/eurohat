from uuid import UUID

from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.api.deps import CurrentUser, DbDep
from app.models import Order, ProductRequest, ShipmentBatch
from app.schemas import OrderOut, PayIn
from app.services.orders import load_order, pay_order
from app.services.serializers import serialize_order

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.get("", response_model=list[OrderOut])
def list_my_orders(user: CurrentUser, db: DbDep) -> list[dict]:
    rows = db.scalars(
        select(Order)
        .options(
            selectinload(Order.request).selectinload(ProductRequest.quotes),
            selectinload(Order.quote),
            selectinload(Order.batch).selectinload(ShipmentBatch.orders),
        )
        .where(Order.customer_id == user.id)
        .order_by(Order.created_at.desc())
    ).all()
    return [serialize_order(row) for row in rows]


@router.get("/{order_id}", response_model=OrderOut)
def get_my_order(order_id: UUID, user: CurrentUser, db: DbDep) -> dict:
    order = load_order(db, order_id)
    if order.customer_id != user.id:
        raise HTTPException(status_code=403, detail="Not your order")
    return serialize_order(order)


@router.post("/{order_id}/pay", response_model=OrderOut)
def pay(order_id: UUID, payload: PayIn, user: CurrentUser, db: DbDep) -> dict:
    order = pay_order(db, user, order_id, payload.payment_method)
    return serialize_order(order)

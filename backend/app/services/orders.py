from datetime import UTC, datetime
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import FulfillmentStatus, Order, PaymentStatus, ProductRequest, ShipmentBatch, User


def load_order(db: Session, order_id: UUID) -> Order:
    order = db.scalar(
        select(Order)
        .options(
            selectinload(Order.request).selectinload(ProductRequest.quotes),
            selectinload(Order.quote),
            selectinload(Order.batch).selectinload(ShipmentBatch.orders),
            selectinload(Order.customer),
        )
        .where(Order.id == order_id)
    )
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order


def pay_order(db: Session, customer: User, order_id: UUID, method: str) -> Order:
    order = load_order(db, order_id)
    if order.customer_id != customer.id:
        raise HTTPException(status_code=403, detail="Not your order")
    if order.payment_status != PaymentStatus.pending:
        raise HTTPException(status_code=400, detail="Order is already paid")
    order.payment_status = PaymentStatus.paid
    order.fulfillment_status = FulfillmentStatus.confirmed
    order.payment_method = method
    order.paid_at = datetime.now(UTC)
    db.commit()
    return load_order(db, order.id)

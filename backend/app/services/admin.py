from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import (
    BatchStatus,
    FulfillmentStatus,
    Order,
    PaymentStatus,
    ProductRequest,
    Quote,
    QuoteStatus,
    RequestStatus,
    ShipmentBatch,
    User,
    UserRole,
)


def admin_stats(db: Session) -> dict:
    customers = db.scalar(select(func.count()).select_from(User).where(User.role == UserRole.customer)) or 0
    open_requests = (
        db.scalar(
            select(func.count())
            .select_from(ProductRequest)
            .where(ProductRequest.status.in_([RequestStatus.submitted, RequestStatus.quoting]))
        )
        or 0
    )
    pending_quotes = db.scalar(select(func.count()).select_from(Quote).where(Quote.status == QuoteStatus.sent)) or 0
    awaiting_payment = (
        db.scalar(select(func.count()).select_from(Order).where(Order.payment_status == PaymentStatus.pending)) or 0
    )
    ready_to_batch = (
        db.scalar(
            select(func.count())
            .select_from(Order)
            .where(
                Order.fulfillment_status == FulfillmentStatus.purchased,
                Order.batch_id.is_(None),
            )
        )
        or 0
    )
    active_batches = (
        db.scalar(select(func.count()).select_from(ShipmentBatch).where(ShipmentBatch.status != BatchStatus.closed))
        or 0
    )
    paid_orders = db.scalars(select(Order).where(Order.payment_status == PaymentStatus.paid)).all()
    paid_gmv = sum((order.total_bdt for order in paid_orders), Decimal(0))
    revenue = Decimal(0)
    for order in paid_orders:
        quote = db.get(Quote, order.quote_id)
        if quote:
            revenue += quote.markup_bdt + quote.sourcing_fee_bdt
    return {
        "customers": customers,
        "open_requests": open_requests,
        "pending_quotes": pending_quotes,
        "awaiting_payment": awaiting_payment,
        "ready_to_batch": ready_to_batch,
        "active_batches": active_batches,
        "revenue_bdt": revenue,
        "paid_gmv_bdt": paid_gmv,
    }

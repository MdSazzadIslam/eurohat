from datetime import UTC, datetime
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import BatchStatus, FulfillmentStatus, Order, PaymentStatus, ShipmentBatch
from app.services.requests import next_sequence

BATCH_TO_ORDER = {
    BatchStatus.collecting: FulfillmentStatus.in_batch,
    BatchStatus.packed: FulfillmentStatus.in_batch,
    BatchStatus.departed_eu: FulfillmentStatus.shipped,
    BatchStatus.in_transit: FulfillmentStatus.shipped,
    BatchStatus.arrived_bd: FulfillmentStatus.customs,
    BatchStatus.customs_cleared: FulfillmentStatus.customs,
    BatchStatus.distributing: FulfillmentStatus.out_for_delivery,
    BatchStatus.closed: FulfillmentStatus.delivered,
}


def create_batch(db: Session, origin_hub: str, destination: str, notes: str) -> ShipmentBatch:
    year = datetime.now(UTC).year
    number = next_sequence(db, f"batch-{year}")
    batch = ShipmentBatch(
        batch_code=f"EU-BD-{year}-{number:03d}",
        origin_hub=origin_hub,
        destination=destination,
        notes=notes,
    )
    db.add(batch)
    db.commit()
    db.refresh(batch)
    return batch


def add_orders_to_batch(db: Session, batch_id: UUID, order_ids: list[UUID]) -> ShipmentBatch:
    batch = db.scalar(
        select(ShipmentBatch).options(selectinload(ShipmentBatch.orders)).where(ShipmentBatch.id == batch_id)
    )
    if batch is None:
        raise HTTPException(status_code=404, detail="Batch not found")
    if batch.status != BatchStatus.collecting:
        raise HTTPException(status_code=400, detail="Only collecting batches can take new orders")
    orders = db.scalars(select(Order).where(Order.id.in_(order_ids))).all()
    if len(orders) != len(set(order_ids)):
        raise HTTPException(status_code=404, detail="One or more orders were not found")
    for order in orders:
        if order.payment_status != PaymentStatus.paid:
            raise HTTPException(status_code=400, detail=f"{order.order_number} is unpaid")
        if order.fulfillment_status not in {FulfillmentStatus.purchased, FulfillmentStatus.in_batch}:
            raise HTTPException(status_code=400, detail=f"{order.order_number} is not purchased yet")
        if order.batch_id and order.batch_id != batch.id:
            raise HTTPException(status_code=400, detail=f"{order.order_number} is already in another batch")
        order.batch_id = batch.id
        order.fulfillment_status = FulfillmentStatus.in_batch
    db.commit()
    loaded = db.scalar(
        select(ShipmentBatch).options(selectinload(ShipmentBatch.orders)).where(ShipmentBatch.id == batch.id)
    )
    if loaded is None:
        raise HTTPException(status_code=404, detail="Batch not found")
    return loaded


def update_batch_status(db: Session, batch: ShipmentBatch) -> None:
    mapped = BATCH_TO_ORDER.get(batch.status)
    now = datetime.now(UTC)
    if batch.status == BatchStatus.departed_eu and batch.departed_at is None:
        batch.departed_at = now
    if batch.status == BatchStatus.arrived_bd and batch.arrived_at is None:
        batch.arrived_at = now
    if mapped:
        for order in batch.orders:
            if order.fulfillment_status != FulfillmentStatus.cancelled:
                order.fulfillment_status = mapped

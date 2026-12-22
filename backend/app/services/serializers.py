from app.models import Order, ProductRequest, ShipmentBatch
from app.schemas import BatchOut, QuoteOut, RequestOut, UserOut


def serialize_request(request: ProductRequest, include_customer: bool = False) -> dict:
    latest = QuoteOut.model_validate(request.quotes[0]) if request.quotes else None
    customer = UserOut.model_validate(request.customer) if include_customer and request.customer else None
    return RequestOut(
        id=request.id,
        customer_id=request.customer_id,
        product_url=request.product_url,
        product_title=request.product_title,
        product_image_url=request.product_image_url,
        store_name=request.store_name,
        store_country=request.store_country,
        listed_price=request.listed_price,
        listed_currency=request.listed_currency,
        quantity=request.quantity,
        estimated_weight_kg=request.estimated_weight_kg,
        customer_notes=request.customer_notes,
        scrape_notes=request.scrape_notes,
        status=request.status,
        created_at=request.created_at,
        updated_at=request.updated_at,
        latest_quote=latest,
        customer=customer,
    ).model_dump(mode="json")


def serialize_order(order: Order, include_customer: bool = False) -> dict:
    batch = None
    if order.batch:
        batch = BatchOut(
            id=order.batch.id,
            batch_code=order.batch.batch_code,
            status=order.batch.status,
            origin_hub=order.batch.origin_hub,
            destination=order.batch.destination,
            tracking_number=order.batch.tracking_number,
            notes=order.batch.notes,
            departed_at=order.batch.departed_at,
            arrived_at=order.batch.arrived_at,
            created_at=order.batch.created_at,
            order_count=len(order.batch.orders) if order.batch.orders is not None else 0,
        )
    return {
        "id": str(order.id),
        "order_number": order.order_number,
        "customer_id": str(order.customer_id),
        "request_id": str(order.request_id),
        "quote_id": str(order.quote_id),
        "batch_id": str(order.batch_id) if order.batch_id else None,
        "total_bdt": str(order.total_bdt),
        "payment_status": order.payment_status.value,
        "fulfillment_status": order.fulfillment_status.value,
        "payment_method": order.payment_method,
        "shipping_name": order.shipping_name,
        "shipping_phone": order.shipping_phone,
        "shipping_address": order.shipping_address,
        "shipping_city": order.shipping_city,
        "shipping_district": order.shipping_district,
        "shipping_postal_code": order.shipping_postal_code,
        "purchase_reference": order.purchase_reference,
        "admin_notes": order.admin_notes,
        "confirmed_at": order.confirmed_at.isoformat() if order.confirmed_at else None,
        "paid_at": order.paid_at.isoformat() if order.paid_at else None,
        "created_at": order.created_at.isoformat(),
        "request": serialize_request(order.request) if order.request else None,
        "quote": QuoteOut.model_validate(order.quote).model_dump(mode="json") if order.quote else None,
        "batch": batch.model_dump(mode="json") if batch else None,
        "customer": UserOut.model_validate(order.customer).model_dump(mode="json")
        if include_customer and order.customer
        else None,
    }


def serialize_batch(batch: ShipmentBatch) -> dict:
    return BatchOut(
        id=batch.id,
        batch_code=batch.batch_code,
        status=batch.status,
        origin_hub=batch.origin_hub,
        destination=batch.destination,
        tracking_number=batch.tracking_number,
        notes=batch.notes,
        departed_at=batch.departed_at,
        arrived_at=batch.arrived_at,
        created_at=batch.created_at,
        order_count=len(batch.orders) if batch.orders is not None else 0,
    ).model_dump(mode="json")

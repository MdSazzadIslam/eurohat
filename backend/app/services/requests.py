from datetime import UTC, datetime, timedelta
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import (
    FulfillmentStatus,
    Order,
    PaymentStatus,
    ProductRequest,
    Quote,
    QuoteStatus,
    RequestStatus,
    SequenceCounter,
    User,
)
from app.schemas import QuoteCreate, QuotePreviewIn, RequestCreate
from app.services.catalog import get_pricing
from app.services.pricing import PricingInput, calculate_landed_price
from app.services.scraping import scrape_product


def next_sequence(db: Session, name: str) -> int:
    counter = db.scalar(select(SequenceCounter).where(SequenceCounter.name == name).with_for_update())
    if counter is None:
        counter = SequenceCounter(name=name, value=0)
        db.add(counter)
        db.flush()
    counter.value += 1
    db.flush()
    return counter.value


def load_request(db: Session, request_id: UUID) -> ProductRequest:
    request = db.scalar(
        select(ProductRequest)
        .options(selectinload(ProductRequest.quotes), selectinload(ProductRequest.customer))
        .where(ProductRequest.id == request_id)
    )
    if request is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
    return request


def create_product_request(db: Session, customer: User, payload: RequestCreate) -> ProductRequest:
    scraped = scrape_product(str(payload.product_url))
    title = payload.product_title.strip() or scraped.title
    listed_price = payload.listed_price or scraped.price
    request = ProductRequest(
        customer_id=customer.id,
        product_url=str(payload.product_url),
        product_title=title,
        product_image_url=scraped.image_url,
        store_name=scraped.store_name,
        store_country=scraped.store_country,
        listed_price=listed_price,
        listed_currency=scraped.currency,
        quantity=payload.quantity,
        estimated_weight_kg=payload.estimated_weight_kg,
        customer_notes=payload.customer_notes,
        scrape_notes=scraped.notes,
        status=RequestStatus.submitted,
    )
    db.add(request)
    db.commit()
    return load_request(db, request.id)


def expire_if_needed(quote: Quote) -> Quote:
    if quote.status == QuoteStatus.sent and quote.valid_until < datetime.now(UTC):
        quote.status = QuoteStatus.expired
    return quote


def build_pricing_input(db: Session, payload: QuotePreviewIn) -> PricingInput:
    settings = get_pricing(db)
    duty = payload.duty_percent if payload.duty_percent is not None else settings.default_duty_percent
    return PricingInput(
        product_cost_eur=payload.product_cost_eur,
        quantity=payload.quantity,
        weight_kg=payload.weight_kg,
        markup_percent=settings.markup_percent,
        sourcing_fee_eur=settings.sourcing_fee_eur,
        fx_eur_bdt=settings.fx_eur_bdt,
        duty_percent=duty,
        vat_percent=settings.vat_percent,
        intl_shipping_per_kg_eur=settings.intl_shipping_per_kg_eur,
        min_intl_shipping_eur=settings.min_intl_shipping_eur,
        local_delivery_bdt=settings.local_delivery_bdt,
    )


def create_quote(db: Session, admin: User, request_id: UUID, payload: QuoteCreate) -> Quote:
    request = load_request(db, request_id)
    if request.status in {RequestStatus.accepted, RequestStatus.cancelled}:
        raise HTTPException(status_code=400, detail="This request can no longer be quoted")
    for existing in request.quotes:
        if existing.status == QuoteStatus.sent:
            existing.status = QuoteStatus.superseded
    priced = calculate_landed_price(build_pricing_input(db, payload))
    settings = get_pricing(db)
    request.product_title = payload.product_title
    request.store_name = payload.store_name or request.store_name
    request.store_country = payload.store_country or request.store_country
    if payload.product_image_url:
        request.product_image_url = payload.product_image_url
    request.quantity = payload.quantity
    request.estimated_weight_kg = payload.weight_kg
    request.listed_price = payload.product_cost_eur
    request.status = RequestStatus.quoted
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
        admin_notes=payload.admin_notes,
        status=QuoteStatus.sent,
        valid_until=datetime.now(UTC) + timedelta(hours=settings.quote_validity_hours),
    )
    db.add(quote)
    db.commit()
    db.refresh(quote)
    return quote


def accept_quote(db: Session, customer: User, quote_id: UUID) -> Order:
    from app.services.orders import load_order

    quote = db.scalar(select(Quote).options(selectinload(Quote.request)).where(Quote.id == quote_id))
    if quote is None:
        raise HTTPException(status_code=404, detail="Quote not found")
    expire_if_needed(quote)
    request = quote.request
    if request.customer_id != customer.id:
        raise HTTPException(status_code=403, detail="Not your quote")
    if quote.status != QuoteStatus.sent:
        raise HTTPException(status_code=400, detail="Quote is not available to accept")
    if not customer.address_line or not customer.phone:
        raise HTTPException(status_code=400, detail="Add a delivery address and phone number first")

    quote.status = QuoteStatus.accepted
    request.status = RequestStatus.accepted
    year = datetime.now(UTC).year
    number = next_sequence(db, f"order-{year}")
    order = Order(
        order_number=f"EH-{year}-{number:04d}",
        customer_id=customer.id,
        request_id=request.id,
        quote_id=quote.id,
        total_bdt=quote.total_bdt,
        payment_status=PaymentStatus.pending,
        fulfillment_status=FulfillmentStatus.awaiting_payment,
        shipping_name=customer.full_name,
        shipping_phone=customer.phone,
        shipping_address=customer.address_line,
        shipping_city=customer.city,
        shipping_district=customer.district,
        shipping_postal_code=customer.postal_code,
        confirmed_at=datetime.now(UTC),
    )
    db.add(order)
    db.commit()
    return load_order(db, order.id)


def decline_quote(db: Session, customer: User, quote_id: UUID) -> Quote:
    quote = db.scalar(select(Quote).options(selectinload(Quote.request)).where(Quote.id == quote_id))
    if quote is None:
        raise HTTPException(status_code=404, detail="Quote not found")
    expire_if_needed(quote)
    if quote.request.customer_id != customer.id:
        raise HTTPException(status_code=403, detail="Not your quote")
    if quote.status != QuoteStatus.sent:
        raise HTTPException(status_code=400, detail="Quote cannot be declined")
    quote.status = QuoteStatus.declined
    quote.request.status = RequestStatus.declined
    db.commit()
    db.refresh(quote)
    return quote

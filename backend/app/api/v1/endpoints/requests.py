from uuid import UUID

from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.api.deps import CurrentUser, DbDep
from app.models import ProductRequest, Quote
from app.schemas import QuoteOut, RequestCreate, RequestOut
from app.services.requests import (
    accept_quote,
    create_product_request,
    decline_quote,
    expire_if_needed,
    load_request,
)
from app.services.serializers import serialize_order, serialize_request

router = APIRouter(prefix="/api", tags=["requests"])


@router.post("/requests", response_model=RequestOut)
def submit_request(payload: RequestCreate, user: CurrentUser, db: DbDep) -> dict:
    request = create_product_request(db, user, payload)
    return serialize_request(request)


@router.get("/requests", response_model=list[RequestOut])
def list_my_requests(user: CurrentUser, db: DbDep) -> list[dict]:
    rows = db.scalars(
        select(ProductRequest)
        .options(selectinload(ProductRequest.quotes))
        .where(ProductRequest.customer_id == user.id)
        .order_by(ProductRequest.created_at.desc())
    ).all()
    return [serialize_request(row) for row in rows]


@router.get("/requests/{request_id}", response_model=RequestOut)
def get_my_request(request_id: UUID, user: CurrentUser, db: DbDep) -> dict:
    request = load_request(db, request_id)
    if request.customer_id != user.id:
        raise HTTPException(status_code=403, detail="Not your request")
    if request.quotes:
        expire_if_needed(request.quotes[0])
        db.commit()
    return serialize_request(request)


@router.get("/quotes/{quote_id}", response_model=QuoteOut)
def get_quote(quote_id: UUID, user: CurrentUser, db: DbDep) -> Quote:
    quote = db.scalar(select(Quote).options(selectinload(Quote.request)).where(Quote.id == quote_id))
    if quote is None:
        raise HTTPException(status_code=404, detail="Quote not found")
    if quote.request.customer_id != user.id and user.role.value != "admin":
        raise HTTPException(status_code=403, detail="Not your quote")
    expire_if_needed(quote)
    db.commit()
    db.refresh(quote)
    return quote


@router.post("/quotes/{quote_id}/accept")
def accept(quote_id: UUID, user: CurrentUser, db: DbDep) -> dict:
    order = accept_quote(db, user, quote_id)
    return serialize_order(order)


@router.post("/quotes/{quote_id}/decline", response_model=QuoteOut)
def decline(quote_id: UUID, user: CurrentUser, db: DbDep) -> Quote:
    return decline_quote(db, user, quote_id)

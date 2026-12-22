from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field, HttpUrl

from app.models.enums import QuoteStatus, RequestStatus
from app.schemas.auth import UserOut
from app.schemas.common import ORMModel


class RequestCreate(BaseModel):
    product_url: HttpUrl
    quantity: int = Field(default=1, ge=1, le=20)
    estimated_weight_kg: Decimal = Field(default=Decimal("0.500"), gt=0, le=30)
    customer_notes: str = Field(default="", max_length=2000)
    listed_price: Decimal | None = Field(default=None, gt=0)
    product_title: str = Field(default="", max_length=400)


class QuoteOut(ORMModel):
    id: UUID
    request_id: UUID
    product_cost_eur: Decimal
    markup_eur: Decimal
    sourcing_fee_eur: Decimal
    intl_shipping_eur: Decimal
    fx_eur_bdt: Decimal
    product_bdt: Decimal
    markup_bdt: Decimal
    sourcing_fee_bdt: Decimal
    intl_shipping_bdt: Decimal
    duty_bdt: Decimal
    vat_bdt: Decimal
    local_delivery_bdt: Decimal
    total_bdt: Decimal
    markup_percent: Decimal
    duty_percent: Decimal
    vat_percent: Decimal
    weight_kg: Decimal
    quantity: int
    admin_notes: str
    status: QuoteStatus
    valid_until: datetime
    created_at: datetime


class RequestOut(ORMModel):
    id: UUID
    customer_id: UUID
    product_url: str
    product_title: str
    product_image_url: str
    store_name: str
    store_country: str
    listed_price: Decimal | None
    listed_currency: str
    quantity: int
    estimated_weight_kg: Decimal
    customer_notes: str
    scrape_notes: str
    status: RequestStatus
    created_at: datetime
    updated_at: datetime
    latest_quote: QuoteOut | None = None
    customer: UserOut | None = None

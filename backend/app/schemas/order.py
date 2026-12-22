from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.enums import BatchStatus, FulfillmentStatus, PaymentStatus
from app.schemas.auth import UserOut
from app.schemas.common import ORMModel
from app.schemas.request import QuoteOut, RequestOut


class PayIn(BaseModel):
    payment_method: str = Field(pattern="^(bkash|nagad|card|bank)$")


class OrderStatusUpdate(BaseModel):
    fulfillment_status: FulfillmentStatus
    purchase_reference: str | None = Field(default=None, max_length=120)
    admin_notes: str | None = Field(default=None, max_length=2000)


class BatchOut(ORMModel):
    id: UUID
    batch_code: str
    status: BatchStatus
    origin_hub: str
    destination: str
    tracking_number: str
    notes: str
    departed_at: datetime | None
    arrived_at: datetime | None
    created_at: datetime
    order_count: int = 0


class OrderOut(ORMModel):
    id: UUID
    order_number: str
    customer_id: UUID
    request_id: UUID
    quote_id: UUID
    batch_id: UUID | None
    total_bdt: Decimal
    payment_status: PaymentStatus
    fulfillment_status: FulfillmentStatus
    payment_method: str
    shipping_name: str
    shipping_phone: str
    shipping_address: str
    shipping_city: str
    shipping_district: str
    shipping_postal_code: str
    purchase_reference: str
    admin_notes: str
    confirmed_at: datetime | None
    paid_at: datetime | None
    created_at: datetime
    request: RequestOut | None = None
    quote: QuoteOut | None = None
    batch: BatchOut | None = None
    customer: UserOut | None = None


class BatchCreate(BaseModel):
    origin_hub: str = Field(default="Berlin", max_length=80)
    destination: str = Field(default="Dhaka", max_length=80)
    notes: str = Field(default="", max_length=2000)


class BatchUpdate(BaseModel):
    status: BatchStatus | None = None
    origin_hub: str | None = Field(default=None, max_length=80)
    destination: str | None = Field(default=None, max_length=80)
    tracking_number: str | None = Field(default=None, max_length=80)
    notes: str | None = Field(default=None, max_length=2000)


class BatchAddOrders(BaseModel):
    order_ids: list[UUID] = Field(min_length=1)

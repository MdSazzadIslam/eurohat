from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, Numeric, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import QuoteStatus, RequestStatus

if TYPE_CHECKING:
    from app.models.order import Order
    from app.models.user import User


class ProductRequest(Base):
    __tablename__ = "product_requests"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    customer_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), index=True)
    product_url: Mapped[str] = mapped_column(Text)
    product_title: Mapped[str] = mapped_column(String(400), default="")
    product_image_url: Mapped[str] = mapped_column(Text, default="")
    store_name: Mapped[str] = mapped_column(String(120), default="")
    store_country: Mapped[str] = mapped_column(String(80), default="")
    listed_price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    listed_currency: Mapped[str] = mapped_column(String(8), default="EUR")
    quantity: Mapped[int] = mapped_column(Integer, default=1)
    estimated_weight_kg: Mapped[Decimal] = mapped_column(Numeric(8, 3), default=Decimal("0.500"))
    customer_notes: Mapped[str] = mapped_column(Text, default="")
    scrape_notes: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[RequestStatus] = mapped_column(
        Enum(RequestStatus, name="request_status"), default=RequestStatus.submitted, index=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    customer: Mapped[User] = relationship(back_populates="requests")
    quotes: Mapped[list[Quote]] = relationship(back_populates="request", order_by="Quote.created_at.desc()")
    order: Mapped[Order | None] = relationship(back_populates="request", uselist=False)


class Quote(Base):
    __tablename__ = "quotes"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    request_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("product_requests.id"), index=True)
    created_by_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"))
    product_cost_eur: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    markup_eur: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    sourcing_fee_eur: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    intl_shipping_eur: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    fx_eur_bdt: Mapped[Decimal] = mapped_column(Numeric(10, 4))
    product_bdt: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    markup_bdt: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    sourcing_fee_bdt: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    intl_shipping_bdt: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    duty_bdt: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    vat_bdt: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    local_delivery_bdt: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    total_bdt: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    markup_percent: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    duty_percent: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    vat_percent: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    weight_kg: Mapped[Decimal] = mapped_column(Numeric(8, 3))
    quantity: Mapped[int] = mapped_column(Integer)
    admin_notes: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[QuoteStatus] = mapped_column(
        Enum(QuoteStatus, name="quote_status"), default=QuoteStatus.sent, index=True
    )
    valid_until: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    request: Mapped[ProductRequest] = relationship(back_populates="quotes")
    created_by: Mapped[User] = relationship()
    order: Mapped[Order | None] = relationship(back_populates="quote", uselist=False)

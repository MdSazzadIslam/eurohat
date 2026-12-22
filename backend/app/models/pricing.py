from datetime import datetime
from decimal import Decimal

from sqlalchemy import DateTime, Integer, Numeric, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class PricingSettings(Base):
    __tablename__ = "pricing_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    markup_percent: Mapped[Decimal] = mapped_column(Numeric(6, 2), default=Decimal("12.00"))
    sourcing_fee_eur: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=Decimal("8.00"))
    fx_eur_bdt: Mapped[Decimal] = mapped_column(Numeric(10, 4), default=Decimal("128.5000"))
    default_duty_percent: Mapped[Decimal] = mapped_column(Numeric(6, 2), default=Decimal("25.00"))
    vat_percent: Mapped[Decimal] = mapped_column(Numeric(6, 2), default=Decimal("15.00"))
    intl_shipping_per_kg_eur: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=Decimal("14.00"))
    min_intl_shipping_eur: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=Decimal("12.00"))
    local_delivery_bdt: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=Decimal("180.00"))
    quote_validity_hours: Mapped[int] = mapped_column(Integer, default=48)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

from decimal import Decimal

from pydantic import BaseModel, Field

from app.schemas.common import ORMModel


class PricingPublic(ORMModel):
    markup_percent: Decimal
    sourcing_fee_eur: Decimal
    fx_eur_bdt: Decimal
    default_duty_percent: Decimal
    vat_percent: Decimal
    intl_shipping_per_kg_eur: Decimal
    min_intl_shipping_eur: Decimal
    local_delivery_bdt: Decimal
    quote_validity_hours: int


class PricingUpdate(BaseModel):
    markup_percent: Decimal = Field(ge=0, le=100)
    sourcing_fee_eur: Decimal = Field(ge=0)
    fx_eur_bdt: Decimal = Field(gt=0)
    default_duty_percent: Decimal = Field(ge=0, le=200)
    vat_percent: Decimal = Field(ge=0, le=100)
    intl_shipping_per_kg_eur: Decimal = Field(ge=0)
    min_intl_shipping_eur: Decimal = Field(ge=0)
    local_delivery_bdt: Decimal = Field(ge=0)
    quote_validity_hours: int = Field(ge=1, le=336)


class QuotePreviewIn(BaseModel):
    product_cost_eur: Decimal = Field(gt=0)
    quantity: int = Field(ge=1, le=20)
    weight_kg: Decimal = Field(gt=0, le=30)
    duty_percent: Decimal | None = Field(default=None, ge=0, le=200)


class QuoteCreate(QuotePreviewIn):
    product_title: str = Field(min_length=2, max_length=400)
    store_name: str = Field(default="", max_length=120)
    store_country: str = Field(default="", max_length=80)
    product_image_url: str = Field(default="", max_length=2000)
    admin_notes: str = Field(default="", max_length=2000)


class LandedPriceOut(BaseModel):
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
    quantity: int
    weight_kg: Decimal
    revenue_bdt: Decimal

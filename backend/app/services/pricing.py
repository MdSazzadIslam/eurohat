from dataclasses import asdict, dataclass
from decimal import ROUND_HALF_UP, Decimal

TWOPLACES = Decimal("0.01")
THREEPLACES = Decimal("0.001")


def money(value: Decimal | float | str) -> Decimal:
    return Decimal(str(value)).quantize(TWOPLACES, rounding=ROUND_HALF_UP)


def weight(value: Decimal | float | str) -> Decimal:
    return Decimal(str(value)).quantize(THREEPLACES, rounding=ROUND_HALF_UP)


@dataclass(frozen=True)
class PricingInput:
    product_cost_eur: Decimal
    quantity: int
    weight_kg: Decimal
    markup_percent: Decimal
    sourcing_fee_eur: Decimal
    fx_eur_bdt: Decimal
    duty_percent: Decimal
    vat_percent: Decimal
    intl_shipping_per_kg_eur: Decimal
    min_intl_shipping_eur: Decimal
    local_delivery_bdt: Decimal


@dataclass(frozen=True)
class LandedPrice:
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

    def as_dict(self) -> dict:
        return asdict(self)


def calculate_landed_price(data: PricingInput) -> LandedPrice:
    if data.quantity < 1:
        raise ValueError("Quantity must be at least 1")
    if data.product_cost_eur <= 0:
        raise ValueError("Product cost must be greater than zero")

    quantity = Decimal(data.quantity)
    unit_cost = money(data.product_cost_eur)
    goods_eur = money(unit_cost * quantity)
    markup_eur = money(goods_eur * money(data.markup_percent) / Decimal(100))
    sourcing_fee_eur = money(data.sourcing_fee_eur)
    total_weight = weight(data.weight_kg) * quantity
    shipping_eur = money(max(money(data.min_intl_shipping_eur), money(total_weight * data.intl_shipping_per_kg_eur)))

    fx = Decimal(str(data.fx_eur_bdt))
    product_bdt = money(goods_eur * fx)
    markup_bdt = money(markup_eur * fx)
    sourcing_fee_bdt = money(sourcing_fee_eur * fx)
    intl_shipping_bdt = money(shipping_eur * fx)

    # Bangladesh customs typically assess duty on CIF: goods + international freight.
    cif_bdt = money((goods_eur + markup_eur + shipping_eur) * fx)
    duty_bdt = money(cif_bdt * money(data.duty_percent) / Decimal(100))
    vat_bdt = money((cif_bdt + duty_bdt) * money(data.vat_percent) / Decimal(100))
    local_delivery_bdt = money(data.local_delivery_bdt)
    total_bdt = money(
        product_bdt
        + markup_bdt
        + sourcing_fee_bdt
        + intl_shipping_bdt
        + duty_bdt
        + vat_bdt
        + local_delivery_bdt
    )

    return LandedPrice(
        product_cost_eur=goods_eur,
        markup_eur=markup_eur,
        sourcing_fee_eur=sourcing_fee_eur,
        intl_shipping_eur=shipping_eur,
        fx_eur_bdt=fx,
        product_bdt=product_bdt,
        markup_bdt=markup_bdt,
        sourcing_fee_bdt=sourcing_fee_bdt,
        intl_shipping_bdt=intl_shipping_bdt,
        duty_bdt=duty_bdt,
        vat_bdt=vat_bdt,
        local_delivery_bdt=local_delivery_bdt,
        total_bdt=total_bdt,
        markup_percent=money(data.markup_percent),
        duty_percent=money(data.duty_percent),
        vat_percent=money(data.vat_percent),
        quantity=data.quantity,
        weight_kg=weight(data.weight_kg),
        revenue_bdt=money(markup_bdt + sourcing_fee_bdt),
    )

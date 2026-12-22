from decimal import Decimal

from app.services.pricing import PricingInput, calculate_landed_price


def sample_input(**overrides: object) -> PricingInput:
    data = {
        "product_cost_eur": Decimal("100.00"),
        "quantity": 1,
        "weight_kg": Decimal("1.000"),
        "markup_percent": Decimal("12.00"),
        "sourcing_fee_eur": Decimal("8.00"),
        "fx_eur_bdt": Decimal("128.50"),
        "duty_percent": Decimal("25.00"),
        "vat_percent": Decimal("15.00"),
        "intl_shipping_per_kg_eur": Decimal("14.00"),
        "min_intl_shipping_eur": Decimal("12.00"),
        "local_delivery_bdt": Decimal("180.00"),
    }
    data.update(overrides)
    return PricingInput(**data)  # type: ignore[arg-type]


def test_landed_price_includes_markup_and_sourcing_fee() -> None:
    result = calculate_landed_price(sample_input())
    assert result.markup_eur == Decimal("12.00")
    assert result.sourcing_fee_eur == Decimal("8.00")
    assert result.revenue_bdt == result.markup_bdt + result.sourcing_fee_bdt
    assert result.total_bdt > result.product_bdt
    assert result.intl_shipping_eur == Decimal("14.00")


def test_minimum_shipping_applies_to_light_parcels() -> None:
    result = calculate_landed_price(sample_input(weight_kg=Decimal("0.200")))
    assert result.intl_shipping_eur == Decimal("12.00")


def test_quantity_scales_goods_and_weight() -> None:
    result = calculate_landed_price(sample_input(quantity=2, weight_kg=Decimal("1.000")))
    assert result.product_cost_eur == Decimal("200.00")
    assert result.markup_eur == Decimal("24.00")
    assert result.intl_shipping_eur == Decimal("28.00")

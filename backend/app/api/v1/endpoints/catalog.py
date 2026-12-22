from fastapi import APIRouter

from app.api.deps import DbDep
from app.schemas import PricingPublic
from app.services.catalog import get_pricing

router = APIRouter(prefix="/api", tags=["catalog"])


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/pricing", response_model=PricingPublic)
def public_pricing(db: DbDep) -> PricingPublic:
    return get_pricing(db)

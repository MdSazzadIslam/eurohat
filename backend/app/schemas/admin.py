from decimal import Decimal

from pydantic import BaseModel


class AdminStats(BaseModel):
    customers: int
    open_requests: int
    pending_quotes: int
    awaiting_payment: int
    ready_to_batch: int
    active_batches: int
    revenue_bdt: Decimal
    paid_gmv_bdt: Decimal

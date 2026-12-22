import enum


class UserRole(str, enum.Enum):
    customer = "customer"
    admin = "admin"


class RequestStatus(str, enum.Enum):
    submitted = "submitted"
    quoting = "quoting"
    quoted = "quoted"
    accepted = "accepted"
    declined = "declined"
    cancelled = "cancelled"


class QuoteStatus(str, enum.Enum):
    draft = "draft"
    sent = "sent"
    accepted = "accepted"
    declined = "declined"
    expired = "expired"
    superseded = "superseded"


class PaymentStatus(str, enum.Enum):
    pending = "pending"
    paid = "paid"
    refunded = "refunded"


class FulfillmentStatus(str, enum.Enum):
    awaiting_payment = "awaiting_payment"
    confirmed = "confirmed"
    purchasing = "purchasing"
    purchased = "purchased"
    in_batch = "in_batch"
    shipped = "shipped"
    customs = "customs"
    out_for_delivery = "out_for_delivery"
    delivered = "delivered"
    cancelled = "cancelled"


class BatchStatus(str, enum.Enum):
    collecting = "collecting"
    packed = "packed"
    departed_eu = "departed_eu"
    in_transit = "in_transit"
    arrived_bd = "arrived_bd"
    customs_cleared = "customs_cleared"
    distributing = "distributing"
    closed = "closed"

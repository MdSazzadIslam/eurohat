import { api } from "@/lib/api";
import type { AdminStats, Batch, LandedPrice, Order, Pricing, ProductRequest, Quote } from "@/lib/types";

export function getAdminStats() {
  return api<AdminStats>("/api/admin/stats");
}

export function listAdminRequests() {
  return api<ProductRequest[]>("/api/admin/requests");
}

export function getAdminRequest(id: string) {
  return api<ProductRequest>(`/api/admin/requests/${id}`);
}

export function previewQuote(payload: {
  product_cost_eur: string;
  quantity: number;
  weight_kg: string;
  duty_percent: string;
}) {
  return api<LandedPrice>("/api/admin/quotes/preview", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function sendQuote(requestId: string, payload: Record<string, string | number>) {
  return api<Quote>(`/api/admin/requests/${requestId}/quotes`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listAdminOrders() {
  return api<Order[]>("/api/admin/orders");
}

export function updateAdminOrder(
  id: string,
  payload: { fulfillment_status: string; purchase_reference?: string },
) {
  return api<Order>(`/api/admin/orders/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function listAdminBatches() {
  return api<Batch[]>("/api/admin/batches");
}

export function getAdminBatch(id: string) {
  return api<Batch>(`/api/admin/batches/${id}`);
}

export function createAdminBatch(payload: {
  origin_hub: FormDataEntryValue | null;
  destination: FormDataEntryValue | null;
  notes: FormDataEntryValue | null;
}) {
  return api<Batch>("/api/admin/batches", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function addOrdersToBatch(batchId: string, orderIds: string[]) {
  return api<Batch>(`/api/admin/batches/${batchId}/orders`, {
    method: "POST",
    body: JSON.stringify({ order_ids: orderIds }),
  });
}

export function updateAdminBatch(batchId: string, payload: { status: string; tracking_number: string }) {
  return api<Batch>(`/api/admin/batches/${batchId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function getAdminPricing() {
  return api<Pricing>("/api/admin/pricing");
}

export function updateAdminPricing(payload: Record<string, string | number>) {
  return api<Pricing>("/api/admin/pricing", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

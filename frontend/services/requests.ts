import { api } from "@/lib/api";
import type { Order, ProductRequest, Quote } from "@/lib/types";

export type RequestPayload = {
  product_url: FormDataEntryValue | null;
  quantity: number;
  estimated_weight_kg: FormDataEntryValue | null;
  listed_price: FormDataEntryValue | null;
  product_title: FormDataEntryValue | null;
  customer_notes: FormDataEntryValue | null;
};

export function listMyRequests() {
  return api<ProductRequest[]>("/api/requests");
}

export function getMyRequest(id: string) {
  return api<ProductRequest>(`/api/requests/${id}`);
}

export function createRequest(payload: RequestPayload) {
  return api<ProductRequest>("/api/requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function acceptQuote(quoteId: string) {
  return api<Order>(`/api/quotes/${quoteId}/accept`, { method: "POST" });
}

export function declineQuote(quoteId: string) {
  return api<Quote>(`/api/quotes/${quoteId}/decline`, { method: "POST" });
}

import { api } from "@/lib/api";
import type { Order } from "@/lib/types";

export function listMyOrders() {
  return api<Order[]>("/api/orders");
}

export function getMyOrder(id: string) {
  return api<Order>(`/api/orders/${id}`);
}

export function payOrder(id: string, payment_method: string) {
  return api<Order>(`/api/orders/${id}/pay`, {
    method: "POST",
    body: JSON.stringify({ payment_method }),
  });
}

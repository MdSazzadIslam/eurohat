"use client";

import { useQuery } from "@/hooks/useQuery";
import { queryKeys } from "@/lib/queryKeys";
import { getMyOrder, listMyOrders } from "@/services/orders";

export function useMyOrders() {
  return useQuery(queryKeys.orders, listMyOrders);
}

export function useMyOrder(id: string) {
  return useQuery(queryKeys.order(id), () => getMyOrder(id));
}

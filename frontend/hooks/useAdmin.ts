"use client";

import { useQuery } from "@/hooks/useQuery";
import { queryKeys } from "@/lib/queryKeys";
import {
  getAdminBatch,
  getAdminPricing,
  getAdminRequest,
  getAdminStats,
  listAdminBatches,
  listAdminOrders,
  listAdminRequests,
} from "@/services/admin";

export function useAdminStats() {
  return useQuery(queryKeys.adminStats, getAdminStats);
}

export function useAdminRequests() {
  return useQuery(queryKeys.adminRequests, listAdminRequests);
}

export function useAdminRequest(id: string) {
  return useQuery(queryKeys.adminRequest(id), () => getAdminRequest(id));
}

export function useAdminOrders() {
  return useQuery(queryKeys.adminOrders, listAdminOrders);
}

export function useAdminBatches() {
  return useQuery(queryKeys.adminBatches, listAdminBatches);
}

export function useAdminBatch(id: string) {
  return useQuery(queryKeys.adminBatch(id), () => getAdminBatch(id));
}

export function useAdminPricing() {
  return useQuery(queryKeys.adminPricing, getAdminPricing);
}

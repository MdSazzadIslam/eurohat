"use client";

import { useQuery } from "@/hooks/useQuery";
import { queryKeys } from "@/lib/queryKeys";
import { getPublicPricing } from "@/services/catalog";

export function usePricing() {
  return useQuery(queryKeys.pricing, getPublicPricing);
}

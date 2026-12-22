import { api } from "@/lib/api";
import type { Pricing } from "@/lib/types";

export function getPublicPricing() {
  return api<Pricing>("/api/pricing");
}

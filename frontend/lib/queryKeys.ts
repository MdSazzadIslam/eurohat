export const queryKeys = {
  pricing: ["pricing"] as const,
  requests: ["requests"] as const,
  request: (id: string) => ["requests", id] as const,
  orders: ["orders"] as const,
  order: (id: string) => ["orders", id] as const,
  adminStats: ["admin", "stats"] as const,
  adminRequests: ["admin", "requests"] as const,
  adminRequest: (id: string) => ["admin", "requests", id] as const,
  adminOrders: ["admin", "orders"] as const,
  adminBatches: ["admin", "batches"] as const,
  adminBatch: (id: string) => ["admin", "batches", id] as const,
  adminPricing: ["admin", "pricing"] as const,
};

"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useAdminOrders as useAdminOrderList } from "@/hooks/useAdmin";
import { useMutation } from "@/hooks/useMutation";
import { queryKeys } from "@/lib/queryKeys";
import type { Order } from "@/lib/types";
import { updateAdminOrder } from "@/services/admin";

export function useAdminOrderDesk() {
  const queryClient = useQueryClient();
  const query = useAdminOrderList();
  const mutation = useMutation(async (order: Order, fulfillment_status: string) => {
    const purchase_reference =
      fulfillment_status === "purchased"
        ? window.prompt("Purchase reference", order.purchase_reference) ?? ""
        : undefined;
    await updateAdminOrder(order.id, { fulfillment_status, purchase_reference });
    await queryClient.invalidateQueries({ queryKey: queryKeys.adminOrders });
    await queryClient.invalidateQueries({ queryKey: queryKeys.adminBatches });
    await queryClient.invalidateQueries({ queryKey: queryKeys.adminStats });
  });

  async function update(order: Order, fulfillment_status: string) {
    try {
      await mutation.mutate(order, fulfillment_status);
    } catch {
      // Error is stored on the mutation.
    }
  }

  return {
    orders: query.data ?? [],
    loading: query.loading,
    error: query.error || mutation.error,
    update,
  };
}

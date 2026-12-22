"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useMutation } from "@/hooks/useMutation";
import { queryKeys } from "@/lib/queryKeys";
import { payOrder } from "@/services/orders";

export function usePayOrder(orderId: string) {
  const queryClient = useQueryClient();
  const [method, setMethod] = useState("bkash");
  const mutation = useMutation((paymentMethod: string) => payOrder(orderId, paymentMethod));

  async function pay() {
    try {
      const order = await mutation.mutate(method);
      queryClient.setQueryData(queryKeys.order(orderId), order);
      await queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      await queryClient.invalidateQueries({ queryKey: queryKeys.requests });
    } catch {
      // Error is stored on the mutation.
    }
  }

  return { method, setMethod, pay, error: mutation.error, pending: mutation.pending };
}

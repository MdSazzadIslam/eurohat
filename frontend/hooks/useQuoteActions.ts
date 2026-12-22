"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useMutation } from "@/hooks/useMutation";
import { queryKeys } from "@/lib/queryKeys";
import { acceptQuote, declineQuote } from "@/services/requests";

export function useQuoteActions() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const acceptMutation = useMutation(acceptQuote);
  const declineMutation = useMutation(async (quoteId: string) => {
    await declineQuote(quoteId);
    await queryClient.invalidateQueries({ queryKey: queryKeys.requests });
  });

  async function accept(quoteId: string) {
    try {
      const order = await acceptMutation.mutate(quoteId);
      queryClient.setQueryData(queryKeys.order(order.id), order);
      await queryClient.invalidateQueries({ queryKey: queryKeys.requests });
      await queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      router.push(`/orders/${order.id}`);
    } catch {
      // Error is stored on the mutation.
    }
  }

  async function decline(quoteId: string) {
    try {
      await declineMutation.mutate(quoteId);
    } catch {
      // Error is stored on the mutation.
    }
  }

  return {
    accept,
    decline,
    error: acceptMutation.error || declineMutation.error,
  };
}

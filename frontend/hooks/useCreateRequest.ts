"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { FormEvent } from "react";
import { useMutation } from "@/hooks/useMutation";
import { queryKeys } from "@/lib/queryKeys";
import { createRequest } from "@/services/requests";

export function useCreateRequest() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const mutation = useMutation(createRequest);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const created = await mutation.mutate({
        product_url: form.get("product_url"),
        quantity: Number(form.get("quantity")),
        estimated_weight_kg: form.get("estimated_weight_kg"),
        listed_price: form.get("listed_price") || null,
        product_title: form.get("product_title"),
        customer_notes: form.get("customer_notes"),
      });
      queryClient.setQueryData(queryKeys.request(created.id), created);
      await queryClient.invalidateQueries({ queryKey: queryKeys.requests });
      router.push(`/requests/${created.id}`);
    } catch {
      // Error is stored on the mutation.
    }
  }

  return { onSubmit, pending: mutation.pending, error: mutation.error };
}

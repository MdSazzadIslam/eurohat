"use client";

import { useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { useAdminPricing as useAdminPricingQuery } from "@/hooks/useAdmin";
import { useMutation } from "@/hooks/useMutation";
import { queryKeys } from "@/lib/queryKeys";
import { updateAdminPricing } from "@/services/admin";

export function useAdminPricingForm() {
  const queryClient = useQueryClient();
  const query = useAdminPricingQuery();
  const [message, setMessage] = useState("");
  const mutation = useMutation(updateAdminPricing);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(
      [...form.entries()].map(([key, value]) => [key, key === "quote_validity_hours" ? Number(value) : String(value)]),
    );
    try {
      const pricing = await mutation.mutate(payload);
      queryClient.setQueryData(queryKeys.adminPricing, pricing);
      await queryClient.invalidateQueries({ queryKey: queryKeys.pricing });
      setMessage("Pricing updated. New quotes will use these rates.");
    } catch {
      setMessage("");
    }
  }

  return {
    pricing: query.data,
    loading: query.loading,
    message,
    error: query.error || mutation.error,
    onSubmit,
    pending: mutation.pending,
  };
}

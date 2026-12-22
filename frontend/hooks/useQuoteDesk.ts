"use client";

import { useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { useMutation } from "@/hooks/useMutation";
import { useAdminRequest } from "@/hooks/useAdmin";
import { queryKeys } from "@/lib/queryKeys";
import type { LandedPrice, ProductRequest } from "@/lib/types";
import { previewQuote, sendQuote } from "@/services/admin";

export type QuoteForm = {
  product_title: string;
  product_cost_eur: string;
  quantity: string;
  weight_kg: string;
  duty_percent: string;
  store_name: string;
  store_country: string;
  admin_notes: string;
};

function formFromRequest(item: ProductRequest | null): QuoteForm {
  return {
    product_title: item?.product_title ?? "",
    product_cost_eur: item?.listed_price ?? "",
    quantity: String(item?.quantity ?? 1),
    weight_kg: item?.estimated_weight_kg ?? "0.5",
    duty_percent: "25",
    store_name: item?.store_name ?? "",
    store_country: item?.store_country ?? "",
    admin_notes: "",
  };
}

export function useQuoteDesk(id: string) {
  const queryClient = useQueryClient();
  const query = useAdminRequest(id);
  const [edits, setEdits] = useState<Partial<QuoteForm>>({});
  const [preview, setPreview] = useState<LandedPrice | null>(null);
  const previewMutation = useMutation(previewQuote);
  const sendMutation = useMutation((payload: Record<string, string | number>) => sendQuote(id, payload));
  const form = { ...formFromRequest(query.data), ...edits };

  function setForm(next: QuoteForm) {
    setEdits(next);
  }

  async function runPreview() {
    try {
      const result = await previewMutation.mutate({
        product_cost_eur: form.product_cost_eur,
        quantity: Number(form.quantity),
        weight_kg: form.weight_kg,
        duty_percent: form.duty_percent,
      });
      setPreview(result);
    } catch {
      // Error is stored on the mutation.
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await sendMutation.mutate({
        ...form,
        quantity: Number(form.quantity),
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.adminRequests });
      await queryClient.invalidateQueries({ queryKey: queryKeys.adminStats });
    } catch {
      // Error is stored on the mutation.
    }
  }

  return {
    item: query.data,
    loading: query.loading,
    form,
    setForm,
    preview,
    runPreview,
    onSubmit,
    error: sendMutation.error || previewMutation.error,
  };
}

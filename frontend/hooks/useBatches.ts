"use client";

import { useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { useAdminBatch, useAdminBatches, useAdminOrders } from "@/hooks/useAdmin";
import { useMutation } from "@/hooks/useMutation";
import { queryKeys } from "@/lib/queryKeys";
import { addOrdersToBatch, createAdminBatch, updateAdminBatch } from "@/services/admin";

async function invalidateBatchQueries(queryClient: ReturnType<typeof useQueryClient>) {
  await queryClient.invalidateQueries({ queryKey: queryKeys.adminBatches });
  await queryClient.invalidateQueries({ queryKey: queryKeys.adminOrders });
  await queryClient.invalidateQueries({ queryKey: queryKeys.adminStats });
}

export function useBatchDesk() {
  const queryClient = useQueryClient();
  const batches = useAdminBatches();
  const orders = useAdminOrders();
  const createMutation = useMutation(createAdminBatch);

  async function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await createMutation.mutate({
        origin_hub: form.get("origin_hub"),
        destination: form.get("destination"),
        notes: form.get("notes"),
      });
      await invalidateBatchQueries(queryClient);
    } catch {
      // Error is stored on the mutation.
    }
  }

  const ready = (orders.data ?? []).filter((order) => order.fulfillment_status === "purchased" && !order.batch_id);

  return {
    batches: batches.data ?? [],
    ready,
    loading: batches.loading || orders.loading,
    error: batches.error || orders.error || createMutation.error,
    onCreate,
    pending: createMutation.pending,
  };
}

export function useBatchDetail(id: string) {
  const queryClient = useQueryClient();
  const batchQuery = useAdminBatch(id);
  const ordersQuery = useAdminOrders();
  const [trackingEdit, setTrackingEdit] = useState<string | null>(null);
  const tracking = trackingEdit ?? batchQuery.data?.tracking_number ?? "";
  const addMutation = useMutation((orderId: string) => addOrdersToBatch(id, [orderId]));
  const updateMutation = useMutation((status: string) =>
    updateAdminBatch(id, { status, tracking_number: tracking }),
  );

  async function add(orderId: string) {
    try {
      await addMutation.mutate(orderId);
      await invalidateBatchQueries(queryClient);
    } catch {
      // Error is stored on the mutation.
    }
  }

  async function update(status: string) {
    try {
      await updateMutation.mutate(status);
      await invalidateBatchQueries(queryClient);
    } catch {
      // Error is stored on the mutation.
    }
  }

  const ready = (ordersQuery.data ?? []).filter(
    (order) => order.fulfillment_status === "purchased" && !order.batch_id,
  );

  return {
    batch: batchQuery.data,
    loading: batchQuery.loading,
    ready,
    tracking,
    setTracking: setTrackingEdit,
    add,
    update,
    error: batchQuery.error || ordersQuery.error || addMutation.error || updateMutation.error,
  };
}

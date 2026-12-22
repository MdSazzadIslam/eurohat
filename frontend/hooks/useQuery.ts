"use client";

import { useQuery as useTanstackQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : error ? "Could not load data" : "";
}

export function useQuery<T>(queryKey: QueryKey, loader: () => Promise<T>) {
  const queryClient = useQueryClient();
  const query = useTanstackQuery({
    queryKey,
    queryFn: loader,
  });

  return {
    data: query.data ?? null,
    error: errorMessage(query.error),
    loading: query.isPending,
    reload: async () => {
      const result = await query.refetch();
      return result.data ?? null;
    },
    setData: (value: T | null | ((current: T | null) => T | null)) => {
      queryClient.setQueryData<T | null>(queryKey, (current) => {
        const nextCurrent = current ?? null;
        return typeof value === "function" ? (value as (current: T | null) => T | null)(nextCurrent) : value;
      });
    },
  };
}

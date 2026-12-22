"use client";

import { useMutation as useTanstackMutation } from "@tanstack/react-query";

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : error ? "Something went wrong" : "";
}

export function useMutation<TArgs extends unknown[], TResult>(action: (...args: TArgs) => Promise<TResult>) {
  const mutation = useTanstackMutation({
    mutationFn: (args: TArgs) => action(...args),
  });

  return {
    mutate: (...args: TArgs) => mutation.mutateAsync(args),
    pending: mutation.isPending,
    error: errorMessage(mutation.error),
    setError: () => mutation.reset(),
  };
}

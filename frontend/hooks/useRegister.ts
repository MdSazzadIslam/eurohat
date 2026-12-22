"use client";

import { useRouter } from "next/navigation";
import { FormEvent } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@/hooks/useMutation";

export function useRegister() {
  const { register } = useAuth();
  const router = useRouter();
  const mutation = useMutation(register);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    try {
      await mutation.mutate(payload);
      router.push("/dashboard");
    } catch {
      // Error is stored on the mutation.
    }
  }

  return { onSubmit, pending: mutation.pending, error: mutation.error };
}

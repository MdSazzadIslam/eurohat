"use client";

import { useRouter } from "next/navigation";
import { FormEvent } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@/hooks/useMutation";

export function useLogin() {
  const { login } = useAuth();
  const router = useRouter();
  const mutation = useMutation(async (email: string, password: string) => login(email, password));

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const user = await mutation.mutate(String(form.get("email")), String(form.get("password")));
      router.push(user.role === "admin" ? "/admin" : "/dashboard");
    } catch {
      // Error is stored on the mutation.
    }
  }

  return { onSubmit, pending: mutation.pending, error: mutation.error };
}

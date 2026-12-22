"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@/hooks/useMutation";
import { updateMe } from "@/services/auth";

export function useAccount() {
  const { user, refresh } = useAuth();
  const [message, setMessage] = useState("");
  const mutation = useMutation(async (payload: Record<string, string>) => {
    await updateMe(payload);
    await refresh();
  });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    try {
      await mutation.mutate(payload);
      setMessage("Delivery details saved.");
    } catch {
      setMessage("");
    }
  }

  return { user, onSubmit, message, error: mutation.error, pending: mutation.pending };
}

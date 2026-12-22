"use client";

import Link from "next/link";
import { ErrorText } from "@/components/ui/Feedback";
import { Field } from "@/components/ui/Field";
import { useLogin } from "@/hooks/useLogin";

export function LoginForm() {
  const { onSubmit, pending, error } = useLogin();

  return (
    <div className="shell grid items-center gap-8 py-12 lg:grid-cols-[1fr_26rem] lg:py-16">
      <div className="rounded-[1.4rem] bg-forest p-8 text-white sm:p-10">
        <p className="text-sm font-semibold text-gold">Welcome back</p>
        <h1 className="mt-3 max-w-md text-4xl leading-tight">Sign in to review quotes and track orders.</h1>
        <p className="mt-4 max-w-md text-white/75">
          Your requests stay on your account, so ops can send a landed BDT quote before you confirm.
        </p>
        <div className="mt-8 rounded-2xl bg-white/8 p-4 text-sm text-white/75">
          <p>Sazzad: sazzad@example.com / Demo1234!</p>
          <p className="mt-1">Shakil: shakil@example.com / Demo1234!</p>
          <p className="mt-1">Sumon: sumon@example.com / Demo1234!</p>
          <p className="mt-1">Ops: tina.r@example.net / Admin123!</p>
        </div>
      </div>
      <form onSubmit={(event) => void onSubmit(event)} className="card space-y-4 p-6">
        <h2 className="text-2xl">Sign in</h2>
        <Field label="Email" name="email" type="email" required defaultValue="sazzad@example.com" />
        <Field label="Password" name="password" type="password" required defaultValue="Demo1234!" />
        <ErrorText message={error} />
        <button className="btn btn-primary w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-sm text-muted">
          New here?{" "}
          <Link href="/register" className="font-semibold text-forest">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}

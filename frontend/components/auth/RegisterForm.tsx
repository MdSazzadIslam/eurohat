"use client";

import Link from "next/link";
import { ErrorText } from "@/components/ui/Feedback";
import { Field } from "@/components/ui/Field";
import { useRegister } from "@/hooks/useRegister";

const fields = [
  ["full_name", "Full name", "text"],
  ["email", "Email", "email"],
  ["password", "Password", "password"],
  ["phone", "Phone", "tel"],
  ["address_line", "Address", "text"],
  ["city", "City", "text"],
  ["district", "District", "text"],
  ["postal_code", "Postal code", "text"],
] as const;

export function RegisterForm() {
  const { onSubmit, pending, error } = useRegister();

  return (
    <div className="shell max-w-3xl py-10">
      <p className="kicker">Account</p>
      <h1 className="mt-2 text-3xl sm:text-4xl">Create your EuroHat account</h1>
      <p className="mt-3 max-w-2xl text-muted">
        We need a Bangladesh delivery address before you can confirm a landed quote.
      </p>
      <form onSubmit={(event) => void onSubmit(event)} className="card mt-8 grid gap-4 p-6 md:grid-cols-2">
        {fields.map(([name, label, type]) => (
          <Field
            key={name}
            label={label}
            name={name}
            type={type}
            required={name !== "postal_code"}
            defaultValue={name === "city" || name === "district" ? "Dhaka" : ""}
          />
        ))}
        <div className="md:col-span-2">
          <ErrorText message={error} />
        </div>
        <button className="btn btn-primary md:col-span-2" disabled={pending}>
          {pending ? "Creating account…" : "Create account"}
        </button>
        <p className="text-sm text-muted md:col-span-2">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-forest">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}

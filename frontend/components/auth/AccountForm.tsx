"use client";

import { ErrorText } from "@/components/ui/Feedback";
import { Field } from "@/components/ui/Field";
import { useAccount } from "@/hooks/useAccount";

export function AccountForm() {
  const { user, onSubmit, message, error, pending } = useAccount();
  if (!user) return null;

  const fields = [
    ["full_name", "Full name", user.full_name],
    ["phone", "Phone", user.phone],
    ["address_line", "Address", user.address_line],
    ["city", "City", user.city],
    ["district", "District", user.district],
    ["postal_code", "Postal code", user.postal_code],
  ] as const;

  return (
    <div className="shell max-w-3xl py-10">
      <p className="kicker">Profile</p>
      <h1 className="mt-2 text-3xl sm:text-4xl">Account</h1>
      <p className="mt-2 text-muted">Keep your Bangladesh delivery details up to date before you confirm a quote.</p>
      <form onSubmit={(event) => void onSubmit(event)} className="card mt-6 grid gap-4 p-6 md:grid-cols-2">
        {fields.map(([name, label, value]) => (
          <Field key={name} label={label} name={name} defaultValue={value} />
        ))}
        {message ? <p className="text-sm text-leaf md:col-span-2">{message}</p> : null}
        <div className="md:col-span-2">
          <ErrorText message={error} />
        </div>
        <button className="btn btn-primary md:col-span-2" disabled={pending}>
          {pending ? "Saving…" : "Save details"}
        </button>
      </form>
    </div>
  );
}

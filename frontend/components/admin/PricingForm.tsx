"use client";

import { ErrorText, LoadingState } from "@/components/ui/Feedback";
import { Field } from "@/components/ui/Field";
import { useAdminPricingForm } from "@/hooks/useAdminPricing";
import type { Pricing } from "@/lib/types";

const fields: [keyof Pricing, string][] = [
  ["markup_percent", "Markup %"],
  ["sourcing_fee_eur", "Sourcing fee EUR"],
  ["fx_eur_bdt", "FX BDT per EUR"],
  ["default_duty_percent", "Default duty %"],
  ["vat_percent", "VAT %"],
  ["intl_shipping_per_kg_eur", "Freight EUR / kg"],
  ["min_intl_shipping_eur", "Minimum freight EUR"],
  ["local_delivery_bdt", "Local delivery BDT"],
  ["quote_validity_hours", "Quote validity hours"],
];

export function PricingForm() {
  const { pricing, loading, message, error, onSubmit, pending } = useAdminPricingForm();

  if (loading && !pricing) return <LoadingState label="Loading pricing…" />;
  if (!pricing) return <LoadingState label={error || "Pricing not found."} />;

  return (
    <div className="shell max-w-3xl py-10">
      <h1 className="text-3xl sm:text-4xl">Pricing desk</h1>
      <form onSubmit={(event) => void onSubmit(event)} className="card mt-6 grid gap-4 p-6 md:grid-cols-2">
        {fields.map(([name, label]) => (
          <Field key={name} label={label} name={name} defaultValue={String(pricing[name])} />
        ))}
        {message ? <p className="text-sm text-leaf md:col-span-2">{message}</p> : null}
        <div className="md:col-span-2">
          <ErrorText message={error} />
        </div>
        <button className="btn btn-primary md:col-span-2" disabled={pending}>
          {pending ? "Saving…" : "Save pricing"}
        </button>
      </form>
    </div>
  );
}

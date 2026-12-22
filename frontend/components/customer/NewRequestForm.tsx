"use client";

import { ErrorText } from "@/components/ui/Feedback";
import { Field, TextAreaField } from "@/components/ui/Field";
import { useCreateRequest } from "@/hooks/useCreateRequest";
import { usePricing } from "@/hooks/usePricing";
import { bdt, eur } from "@/lib/format";

export function NewRequestForm() {
  const { onSubmit, pending, error } = useCreateRequest();
  const { data: pricing } = usePricing();

  return (
    <div className="shell py-10">
      <p className="kicker">New request</p>
      <h1 className="mt-2 text-3xl sm:text-4xl">Request a European product</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Paste the shop link. If the page hides the price, add it yourself so quoting can start faster. You will see the
        landed BDT total after ops sends a quote — nothing is charged yet.
      </p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <form onSubmit={(event) => void onSubmit(event)} className="card space-y-4 p-6">
          <Field label="Product URL" name="product_url" type="url" required placeholder="https://www.zalando.de/..." />
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Quantity" name="quantity" type="number" min={1} defaultValue={1} />
            <Field label="Est. weight (kg)" name="estimated_weight_kg" type="number" step="0.1" defaultValue="0.5" />
            <Field label="Listed price (EUR)" name="listed_price" type="number" step="0.01" placeholder="optional" />
          </div>
          <Field label="Product title" name="product_title" placeholder="optional if the page can be read" />
          <TextAreaField label="Notes for the buyer" name="customer_notes" placeholder="Size, colour, EU plug, gift wrap…" />
          <ErrorText message={error} />
          <button className="btn btn-primary" disabled={pending}>
            {pending ? "Reading the listing…" : "Submit request"}
          </button>
        </form>
        <aside className="card h-fit space-y-4 p-6">
          <p className="text-sm font-semibold text-forest">What the quote will include</p>
          <div className="estimate-total">
            <p className="text-sm text-white/70">Landed cost</p>
            <p className="mt-1 text-2xl font-bold">Quoted after review</p>
            <p className="mt-2 text-sm text-white/70">Shown in BDT before you confirm</p>
          </div>
          <ul className="space-y-3 text-sm">
            <li className="flex justify-between border-b border-line pb-2">
              <span className="text-muted">Markup</span>
              <strong>{pricing ? `${pricing.markup_percent}%` : "12%"}</strong>
            </li>
            <li className="flex justify-between border-b border-line pb-2">
              <span className="text-muted">Sourcing fee</span>
              <strong>{pricing ? eur(pricing.sourcing_fee_eur) : "€8.00"}</strong>
            </li>
            <li className="flex justify-between border-b border-line pb-2">
              <span className="text-muted">FX</span>
              <strong>{pricing ? `${Number(pricing.fx_eur_bdt).toFixed(2)} BDT/EUR` : "128.50"}</strong>
            </li>
            <li className="flex justify-between">
              <span className="text-muted">Local delivery</span>
              <strong>{pricing ? bdt(pricing.local_delivery_bdt) : "৳180"}</strong>
            </li>
          </ul>
          <p className="text-xs text-muted">
            These are current desk rates, not a final quote. Duty, VAT, and shared freight are added after the listing is
            checked.
          </p>
        </aside>
      </div>
    </div>
  );
}

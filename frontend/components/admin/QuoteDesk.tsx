"use client";

import { ProductThumb } from "@/components/ProductThumb";
import { StatusBadge } from "@/components/StatusBadge";
import { ErrorText, LoadingState } from "@/components/ui/Feedback";
import { useQuoteDesk } from "@/hooks/useQuoteDesk";
import { bdt, eur } from "@/lib/format";

const fields = [
  ["product_title", "Product title"],
  ["product_cost_eur", "Unit cost EUR"],
  ["quantity", "Quantity"],
  ["weight_kg", "Weight kg"],
  ["duty_percent", "Duty %"],
  ["store_name", "Store"],
  ["store_country", "Country"],
] as const;

export function QuoteDesk({ id }: { id: string }) {
  const desk = useQuoteDesk(id);

  if (desk.loading && !desk.item) return <LoadingState label="Loading request…" />;
  if (!desk.item) return <LoadingState label="Request not found." />;

  return (
    <div className="shell grid gap-6 py-10 lg:grid-cols-2">
      <section className="card p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <StatusBadge value={desk.item.status} />
            <h1 className="mt-3 text-3xl sm:text-4xl">{desk.item.product_title || "Untitled listing"}</h1>
          </div>
          <ProductThumb
            src={desk.item.product_image_url}
            title={desk.item.product_title || "Untitled listing"}
            className="h-24 w-24 shrink-0"
          />
        </div>
        <p className="mt-2 text-sm text-muted">
          {desk.item.customer?.full_name} · {desk.item.customer?.phone}
        </p>
        <a className="mt-4 block break-all font-medium text-forest" href={desk.item.product_url} target="_blank" rel="noreferrer">
          {desk.item.product_url}
        </a>
        <p className="mt-4 text-sm text-muted">{desk.item.customer_notes}</p>
        {desk.item.latest_quote ? (
          <p className="mt-6 text-sm">
            Latest quote {bdt(desk.item.latest_quote.total_bdt)} · {desk.item.latest_quote.status}
          </p>
        ) : null}
      </section>
      <form onSubmit={(event) => void desk.onSubmit(event)} className="card space-y-4 p-6">
        <h2 className="text-2xl sm:text-3xl">Build landed quote</h2>
        {fields.map(([name, label]) => (
          <label key={name} className="block space-y-2 text-sm">
            {label}
            <input
              className="field"
              value={desk.form[name]}
              onChange={(event) => desk.setForm({ ...desk.form, [name]: event.target.value })}
              required
            />
          </label>
        ))}
        <label className="block space-y-2 text-sm">
          Notes to customer
          <textarea
            className="field min-h-24"
            value={desk.form.admin_notes}
            onChange={(event) => desk.setForm({ ...desk.form, admin_notes: event.target.value })}
          />
        </label>
        <div className="flex gap-3">
          <button className="btn btn-ghost" type="button" onClick={() => void desk.runPreview()}>
            Preview total
          </button>
          <button className="btn btn-primary">Send quote</button>
        </div>
        {desk.preview ? (
          <div className="rounded-2xl bg-paper-2 p-4 text-sm">
            <p>
              Goods {eur(desk.preview.product_cost_eur)} · markup {eur(desk.preview.markup_eur)} · fee{" "}
              {eur(desk.preview.sourcing_fee_eur)}
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight">{bdt(desk.preview.total_bdt)}</p>
            <p className="text-muted">Revenue {bdt(desk.preview.revenue_bdt)}</p>
          </div>
        ) : null}
        <ErrorText message={desk.error} />
      </form>
    </div>
  );
}

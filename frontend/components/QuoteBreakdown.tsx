import { bdt, eur } from "@/lib/format";
import type { Quote } from "@/lib/types";

const rows: { key: keyof Quote; label: string; hint?: string }[] = [
  { key: "product_bdt", label: "Product cost" },
  { key: "markup_bdt", label: "EuroHat markup" },
  { key: "sourcing_fee_bdt", label: "Sourcing fee" },
  { key: "intl_shipping_bdt", label: "Consolidated EU–BD freight" },
  { key: "duty_bdt", label: "Estimated import duty" },
  { key: "vat_bdt", label: "VAT" },
  { key: "local_delivery_bdt", label: "Local delivery" },
];

export function QuoteBreakdown({ quote }: { quote: Quote }) {
  return (
    <div className="space-y-4">
      <div className="estimate-total">
        <p className="text-sm text-white/70">Landed total</p>
        <p className="mt-1 text-4xl font-bold tracking-tight">{bdt(quote.total_bdt)}</p>
        <p className="mt-2 text-sm text-white/70">
          {eur(quote.product_cost_eur)} goods · {quote.quantity} item(s)
        </p>
      </div>
      <dl className="divide-y divide-line rounded-2xl border border-line bg-[#fcfcfa]">
        {rows.map((row) => (
          <div key={row.key} className="flex items-center justify-between px-4 py-3 text-sm">
            <dt className="text-muted">{row.label}</dt>
            <dd className="font-semibold">{bdt(String(quote[row.key]))}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted">
        FX {quote.fx_eur_bdt} BDT/EUR · markup {quote.markup_percent}% · duty {quote.duty_percent}% · VAT{" "}
        {quote.vat_percent}%. Freight is shared across a consolidated shipment. Duty, VAT, and freight are estimates.
      </p>
    </div>
  );
}

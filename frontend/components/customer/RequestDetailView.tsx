"use client";

import { ProductThumb } from "@/components/ProductThumb";
import { QuoteBreakdown } from "@/components/QuoteBreakdown";
import { StatusBadge } from "@/components/StatusBadge";
import { ErrorText, LoadingState } from "@/components/ui/Feedback";
import { useQuoteActions } from "@/hooks/useQuoteActions";
import { useMyRequest } from "@/hooks/useRequests";
import { eur, when } from "@/lib/format";

export function RequestDetailView({ id }: { id: string }) {
  const { data: item, loading, error } = useMyRequest(id);
  const actions = useQuoteActions();

  if (loading && !item) return <LoadingState label="Loading request…" />;
  if (!item) return <LoadingState label={error || "Request not found."} />;

  const quote = item.latest_quote;

  return (
    <div className="shell grid gap-6 py-10 lg:grid-cols-[1fr_0.9fr]">
      <section className="card p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <StatusBadge value={item.status} />
            <h1 className="mt-3 text-3xl sm:text-4xl">{item.product_title || "Product request"}</h1>
            <p className="mt-2 text-sm text-muted">
              {item.store_name} · {item.store_country} · {when(item.created_at)}
            </p>
          </div>
          <ProductThumb
            src={item.product_image_url}
            title={item.product_title || "Product request"}
            className="h-24 w-24 shrink-0"
          />
        </div>
        <dl className="mt-6 space-y-3 text-sm">
          <div>
            <dt className="text-muted">Link</dt>
            <dd>
              <a className="break-all font-medium text-forest" href={item.product_url} target="_blank" rel="noreferrer">
                {item.product_url}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-muted">Quantity / weight</dt>
            <dd>
              {item.quantity} · {item.estimated_weight_kg} kg
            </dd>
          </div>
          {item.listed_price ? (
            <div>
              <dt className="text-muted">Listed price</dt>
              <dd>
                {item.listed_currency} {item.listed_price}
              </dd>
            </div>
          ) : null}
          {item.customer_notes ? (
            <div>
              <dt className="text-muted">Your notes</dt>
              <dd>{item.customer_notes}</dd>
            </div>
          ) : null}
          {item.scrape_notes ? <p className="text-muted">{item.scrape_notes}</p> : null}
        </dl>
      </section>
      <section className="card p-6">
        {quote && quote.status === "sent" ? (
          <>
            <h2 className="text-2xl sm:text-3xl">Landed quote</h2>
            <p className="mt-1 text-sm text-muted">Valid until {when(quote.valid_until)}</p>
            <div className="mt-5">
              <QuoteBreakdown quote={quote} />
            </div>
            {quote.admin_notes ? <p className="mt-4 text-sm text-muted">{quote.admin_notes}</p> : null}
            <div className="mt-3">
              <ErrorText message={actions.error} />
            </div>
            <div className="mt-5 flex gap-3">
              <button className="btn btn-leaf" onClick={() => void actions.accept(quote.id)}>
                Confirm order
              </button>
              <button className="btn btn-ghost" onClick={() => void actions.decline(quote.id)}>
                Decline
              </button>
            </div>
          </>
        ) : (
          <div>
            <h2 className="text-2xl sm:text-3xl">Waiting for a quote</h2>
            <p className="mt-3 text-muted">
              EuroHat ops will confirm the European price
              {item.listed_price ? ` around ${eur(item.listed_price)}` : ""} and send the full landed total in BDT.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

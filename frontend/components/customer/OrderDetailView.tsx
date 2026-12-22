"use client";

import { QuoteBreakdown } from "@/components/QuoteBreakdown";
import { StatusBadge } from "@/components/StatusBadge";
import { ErrorText, LoadingState } from "@/components/ui/Feedback";
import { useMyOrder } from "@/hooks/useOrders";
import { usePayOrder } from "@/hooks/usePayOrder";
import { bdt, labelize, when } from "@/lib/format";

const methods = [
  ["bkash", "bKash"],
  ["nagad", "Nagad"],
  ["card", "Card"],
  ["bank", "Bank transfer"],
];

export function OrderDetailView({ id }: { id: string }) {
  const { data: order, loading, error } = useMyOrder(id);
  const payment = usePayOrder(id);

  if (loading && !order) return <LoadingState label="Loading order…" />;
  if (!order) return <LoadingState label={error || "Order not found."} />;

  return (
    <div className="shell grid gap-6 py-10 lg:grid-cols-2">
      <section className="card space-y-4 p-6">
        <div className="flex items-center gap-3">
          <StatusBadge value={order.payment_status} />
          <StatusBadge value={order.fulfillment_status} />
        </div>
        <h1 className="text-3xl sm:text-4xl">{order.order_number}</h1>
        <p className="text-muted">{order.request?.product_title}</p>
        <p className="text-3xl font-bold tracking-tight">{bdt(order.total_bdt)}</p>
        <p className="text-sm text-muted">
          Ship to {order.shipping_name}, {order.shipping_address}, {order.shipping_city}
        </p>
        {order.batch ? (
          <div className="rounded-2xl bg-paper-2 p-4 text-sm">
            <p className="font-semibold">Batch {order.batch.batch_code}</p>
            <p className="text-muted">
              {labelize(order.batch.status)} · {order.batch.origin_hub} → {order.batch.destination}
            </p>
            {order.batch.tracking_number ? <p>Tracking {order.batch.tracking_number}</p> : null}
          </div>
        ) : (
          <p className="text-sm text-muted">This order will join the next consolidated shipment after purchase.</p>
        )}
        {order.payment_status === "pending" ? (
          <div className="space-y-3">
            <p className="text-sm font-semibold">Pay {bdt(order.total_bdt)} to confirm purchase</p>
            <div className="flex flex-wrap gap-2">
              {methods.map(([value, label]) => (
                <button
                  key={value}
                  className={`btn text-sm ${payment.method === value ? "btn-primary" : "btn-ghost"}`}
                  onClick={() => payment.setMethod(value)}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>
            <ErrorText message={payment.error} />
            <button className="btn btn-leaf" onClick={() => void payment.pay()} disabled={payment.pending}>
              {payment.pending ? "Recording payment…" : "Pay now"}
            </button>
            <p className="text-xs text-muted">Demo checkout records payment instantly. No real charge is made.</p>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Paid {when(order.paid_at)} via {order.payment_method}
          </p>
        )}
      </section>
      <section className="card p-6">{order.quote ? <QuoteBreakdown quote={order.quote} /> : null}</section>
    </div>
  );
}

"use client";

import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState, ErrorText, LoadingState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAdminOrderDesk } from "@/hooks/useAdminOrders";
import { bdt } from "@/lib/format";

const nextStatuses = ["purchasing", "purchased", "cancelled"];

export function AdminOrdersView() {
  const { orders, loading, error, update } = useAdminOrderDesk();

  if (loading && orders.length === 0) return <LoadingState label="Loading orders…" />;

  return (
    <div className="shell py-10">
      <PageHeader title="Orders" />
      <ErrorText message={error} />
      <div className="mt-6 grid gap-4">
        {orders.length === 0 ? <EmptyState message="No orders yet." /> : null}
        {orders.map((order) => (
          <article key={order.id} className="card space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {order.order_number} · {order.customer?.full_name}
                </p>
                <p className="text-sm text-muted">{order.request?.product_title}</p>
              </div>
              <div className="flex items-center gap-2">
                <strong>{bdt(order.total_bdt)}</strong>
                <StatusBadge value={order.payment_status} />
                <StatusBadge value={order.fulfillment_status} />
              </div>
            </div>
            {order.payment_status === "paid" && !["in_batch", "shipped", "delivered"].includes(order.fulfillment_status) ? (
              <div className="flex flex-wrap gap-2">
                {nextStatuses.map((status) => (
                  <button key={status} className="btn btn-ghost text-sm" onClick={() => void update(order, status)}>
                    Mark {status}
                  </button>
                ))}
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}

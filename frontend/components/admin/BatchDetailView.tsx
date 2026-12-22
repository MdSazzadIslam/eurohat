"use client";

import { StatusBadge } from "@/components/StatusBadge";
import { ErrorText, LoadingState } from "@/components/ui/Feedback";
import { useBatchDetail } from "@/hooks/useBatches";
import { bdt } from "@/lib/format";

const statuses = [
  "collecting",
  "packed",
  "departed_eu",
  "in_transit",
  "arrived_bd",
  "customs_cleared",
  "distributing",
  "closed",
];

export function BatchDetailView({ id }: { id: string }) {
  const desk = useBatchDetail(id);

  if (desk.loading && !desk.batch) return <LoadingState label="Loading batch…" />;
  if (!desk.batch) return <LoadingState label="Batch not found." />;

  return (
    <div className="shell space-y-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <StatusBadge value={desk.batch.status} />
          <h1 className="mt-3 text-3xl sm:text-4xl">{desk.batch.batch_code}</h1>
          <p className="text-muted">
            {desk.batch.origin_hub} → {desk.batch.destination}
          </p>
        </div>
        <input
          className="field max-w-xs"
          value={desk.tracking}
          onChange={(event) => desk.setTracking(event.target.value)}
          placeholder="Tracking number"
        />
      </div>
      <ErrorText message={desk.error} />
      <div className="flex flex-wrap gap-2">
        {statuses.map((status) => (
          <button key={status} className="btn btn-ghost text-sm" onClick={() => void desk.update(status)}>
            {status.replaceAll("_", " ")}
          </button>
        ))}
      </div>
      <section className="card p-6">
        <h2 className="text-2xl">Orders in this batch</h2>
        <div className="mt-4 space-y-3">
          {(desk.batch.orders ?? []).map((order) => (
            <div key={order.id} className="flex justify-between border-b border-line pb-3 text-sm">
              <span>
                {order.order_number} · {order.request?.product_title}
              </span>
              <strong>{bdt(order.total_bdt)}</strong>
            </div>
          ))}
        </div>
      </section>
      {desk.batch.status === "collecting" ? (
        <section className="card p-6">
          <h2 className="text-2xl">Add purchased orders</h2>
          <div className="mt-4 space-y-3">
            {desk.ready.map((order) => (
              <div key={order.id} className="flex items-center justify-between gap-3">
                <span>
                  {order.order_number} · {order.request?.product_title}
                </span>
                <button className="btn btn-primary text-sm" onClick={() => void desk.add(order.id)}>
                  Add to batch
                </button>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

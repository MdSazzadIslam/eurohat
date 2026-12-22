"use client";

import Link from "next/link";
import { ErrorText, LoadingState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAdminStats } from "@/hooks/useAdmin";
import { bdt } from "@/lib/format";

export function AdminHomeView() {
  const { data: stats, loading, error } = useAdminStats();

  if (loading && !stats) return <LoadingState label="Loading the operations desk…" />;

  const cards = stats
    ? [
        ["Open requests", stats.open_requests, "/admin/requests"],
        ["Quotes waiting", stats.pending_quotes, "/admin/requests"],
        ["Awaiting payment", stats.awaiting_payment, "/admin/orders"],
        ["Ready to batch", stats.ready_to_batch, "/admin/batches"],
        ["Active batches", stats.active_batches, "/admin/batches"],
        ["Customers", stats.customers, "/admin/requests"],
      ]
    : [];

  return (
    <div className="shell py-10">
      <PageHeader
        title="Operations desk"
        description="Quote landed prices, buy in Europe, and consolidate shipments to Bangladesh."
      />
      <ErrorText message={error} />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {cards.map(([label, value, href]) => (
          <Link key={String(label)} href={String(href)} className="card p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-4xl font-bold tracking-tight">{value}</p>
          </Link>
        ))}
      </div>
      {stats ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="card p-5">
            <p className="text-sm text-muted">Paid GMV</p>
            <p className="mt-2 text-3xl font-bold tracking-tight">{bdt(stats.paid_gmv_bdt)}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-muted">Sourcing + markup revenue</p>
            <p className="mt-2 text-3xl font-bold tracking-tight">{bdt(stats.revenue_bdt)}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { ErrorText, LoadingState } from "@/components/ui/Feedback";
import { Field, TextAreaField } from "@/components/ui/Field";
import { useBatchDesk } from "@/hooks/useBatches";

export function BatchesView() {
  const desk = useBatchDesk();

  if (desk.loading && desk.batches.length === 0) return <LoadingState label="Loading batches…" />;

  return (
    <div className="shell grid gap-6 py-10 lg:grid-cols-[0.9fr_1.1fr]">
      <form onSubmit={(event) => void desk.onCreate(event)} className="card space-y-4 p-6">
        <h1 className="text-3xl sm:text-4xl">Consolidation</h1>
        <p className="text-muted">{desk.ready.length} purchased order(s) waiting for the next EU–BD batch.</p>
        <Field label="Origin hub" name="origin_hub" defaultValue="Berlin" />
        <Field label="Destination" name="destination" defaultValue="Dhaka" />
        <TextAreaField label="Notes" name="notes" defaultValue="Weekly consolidated air freight." />
        <ErrorText message={desk.error} />
        <button className="btn btn-primary" disabled={desk.pending}>
          {desk.pending ? "Opening batch…" : "Open a batch"}
        </button>
      </form>
      <div className="grid gap-4">
        {desk.batches.map((batch) => (
          <Link key={batch.id} href={`/admin/batches/${batch.id}`} className="card flex items-center justify-between p-5">
            <div>
              <p className="font-semibold">{batch.batch_code}</p>
              <p className="text-sm text-muted">
                {batch.origin_hub} → {batch.destination} · {batch.order_count} orders
              </p>
            </div>
            <StatusBadge value={batch.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}

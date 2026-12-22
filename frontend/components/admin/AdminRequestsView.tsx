"use client";

import { RequestCard } from "@/components/customer/RequestCard";
import { EmptyState, ErrorText, LoadingState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAdminRequests } from "@/hooks/useAdmin";

export function AdminRequestsView() {
  const { data, loading, error } = useAdminRequests();
  const rows = data ?? [];

  if (loading && rows.length === 0) return <LoadingState label="Loading requests…" />;

  return (
    <div className="shell py-10">
      <PageHeader title="Product requests" />
      <ErrorText message={error} />
      <div className="mt-6 grid gap-4">
        {rows.length === 0 ? <EmptyState message="No product requests yet." /> : null}
        {rows.map((item) => (
          <RequestCard
            key={item.id}
            item={item}
            href={`/admin/requests/${item.id}`}
            showCustomer
            showQuote={false}
          />
        ))}
      </div>
    </div>
  );
}

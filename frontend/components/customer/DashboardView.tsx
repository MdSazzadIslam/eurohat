"use client";

import Link from "next/link";
import { OrderCard } from "@/components/customer/OrderCard";
import { RequestCard } from "@/components/customer/RequestCard";
import { EmptyState, ErrorText, LoadingState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { useMyOrders } from "@/hooks/useOrders";
import { useMyRequests } from "@/hooks/useRequests";

export function DashboardView() {
  const requests = useMyRequests();
  const orders = useMyOrders();

  if (requests.loading || orders.loading) return <LoadingState label="Loading your workspace…" />;

  return (
    <div className="shell space-y-8 py-10">
      <PageHeader
        title="Your requests"
        description="Paste a European product link and wait for a landed quote in BDT."
        action={
          <Link href="/requests/new" className="btn btn-primary">
            New product request
          </Link>
        }
      />
      <ErrorText message={requests.error || orders.error} />
      <div className="grid gap-4">
        {(requests.data ?? []).length === 0 ? <EmptyState message="No requests yet. Start with a European product link." /> : null}
        {(requests.data ?? []).map((item) => (
          <RequestCard key={item.id} item={item} href={`/requests/${item.id}`} />
        ))}
      </div>
      <div>
        <h2 className="text-2xl">Orders</h2>
        <div className="mt-4 grid gap-4">
          {(orders.data ?? []).length === 0 ? <EmptyState message="Confirmed orders will appear here." /> : null}
          {(orders.data ?? []).map((order) => (
            <OrderCard key={order.id} order={order} href={`/orders/${order.id}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

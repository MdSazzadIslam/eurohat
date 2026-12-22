"use client";

import { OrderCard } from "@/components/customer/OrderCard";
import { EmptyState, ErrorText, LoadingState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { useMyOrders } from "@/hooks/useOrders";

export function OrdersView() {
  const { data, loading, error } = useMyOrders();
  const orders = data ?? [];

  if (loading) return <LoadingState label="Loading orders…" />;

  return (
    <div className="shell py-10">
      <PageHeader title="Orders" description="Confirmed quotes, payments, and shared shipments." />
      <ErrorText message={error} />
      <div className="mt-6 grid gap-4">
        {orders.length === 0 ? <EmptyState message="No orders yet." /> : null}
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} href={`/orders/${order.id}`} showPayment />
        ))}
      </div>
    </div>
  );
}

"use client";

import { useParams } from "next/navigation";
import { OrderDetailView } from "@/components/customer/OrderDetailView";
import { Guard } from "@/components/Guard";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <Guard role="customer">
      <OrderDetailView id={id} key={id} />
    </Guard>
  );
}

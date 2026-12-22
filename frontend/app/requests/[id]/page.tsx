"use client";

import { useParams } from "next/navigation";
import { RequestDetailView } from "@/components/customer/RequestDetailView";
import { Guard } from "@/components/Guard";

export default function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <Guard role="customer">
      <RequestDetailView id={id} key={id} />
    </Guard>
  );
}

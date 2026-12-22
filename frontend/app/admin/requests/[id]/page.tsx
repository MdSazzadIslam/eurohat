"use client";

import { useParams } from "next/navigation";
import { QuoteDesk } from "@/components/admin/QuoteDesk";
import { Guard } from "@/components/Guard";

export default function AdminRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <Guard role="admin">
      <QuoteDesk id={id} key={id} />
    </Guard>
  );
}

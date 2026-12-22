"use client";

import { useParams } from "next/navigation";
import { BatchDetailView } from "@/components/admin/BatchDetailView";
import { Guard } from "@/components/Guard";

export default function AdminBatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <Guard role="admin">
      <BatchDetailView id={id} key={id} />
    </Guard>
  );
}

import { BatchesView } from "@/components/admin/BatchesView";
import { Guard } from "@/components/Guard";

export default function AdminBatchesPage() {
  return (
    <Guard role="admin">
      <BatchesView />
    </Guard>
  );
}

import { AdminRequestsView } from "@/components/admin/AdminRequestsView";
import { Guard } from "@/components/Guard";

export default function AdminRequestsPage() {
  return (
    <Guard role="admin">
      <AdminRequestsView />
    </Guard>
  );
}

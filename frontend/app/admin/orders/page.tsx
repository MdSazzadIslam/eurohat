import { AdminOrdersView } from "@/components/admin/AdminOrdersView";
import { Guard } from "@/components/Guard";

export default function AdminOrdersPage() {
  return (
    <Guard role="admin">
      <AdminOrdersView />
    </Guard>
  );
}

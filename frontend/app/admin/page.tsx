import { AdminHomeView } from "@/components/admin/AdminHomeView";
import { Guard } from "@/components/Guard";

export default function AdminHomePage() {
  return (
    <Guard role="admin">
      <AdminHomeView />
    </Guard>
  );
}

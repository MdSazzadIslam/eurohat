import { DashboardView } from "@/components/customer/DashboardView";
import { Guard } from "@/components/Guard";

export default function DashboardPage() {
  return (
    <Guard role="customer">
      <DashboardView />
    </Guard>
  );
}

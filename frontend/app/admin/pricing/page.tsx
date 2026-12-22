import { PricingForm } from "@/components/admin/PricingForm";
import { Guard } from "@/components/Guard";

export default function AdminPricingPage() {
  return (
    <Guard role="admin">
      <PricingForm />
    </Guard>
  );
}

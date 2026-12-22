import { NewRequestForm } from "@/components/customer/NewRequestForm";
import { Guard } from "@/components/Guard";

export default function NewRequestPage() {
  return (
    <Guard role="customer">
      <NewRequestForm />
    </Guard>
  );
}

import { AccountForm } from "@/components/auth/AccountForm";
import { Guard } from "@/components/Guard";

export default function AccountPage() {
  return (
    <Guard>
      <AccountForm />
    </Guard>
  );
}

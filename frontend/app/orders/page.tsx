import { OrdersView } from "@/components/customer/OrdersView";
import { Guard } from "@/components/Guard";

export default function OrdersPage() {
  return (
    <Guard role="customer">
      <OrdersView />
    </Guard>
  );
}

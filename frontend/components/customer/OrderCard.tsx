import Link from "next/link";
import { ProductThumb } from "@/components/ProductThumb";
import { StatusBadge } from "@/components/StatusBadge";
import { bdt } from "@/lib/format";
import type { Order } from "@/lib/types";

export function OrderCard({ order, href, showPayment = false }: { order: Order; href: string; showPayment?: boolean }) {
  return (
    <Link href={href} className="card flex items-center justify-between p-5 transition hover:border-[#b7cfc4]">
      <div className="flex min-w-0 items-center gap-4">
        <ProductThumb src={order.request?.product_image_url} title={order.request?.product_title || order.order_number} />
        <div className="min-w-0">
          <p className="font-semibold">{order.order_number}</p>
          <p className="text-sm text-muted">{order.request?.product_title}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <strong>{bdt(order.total_bdt)}</strong>
        {showPayment ? <StatusBadge value={order.payment_status} /> : null}
        <StatusBadge value={order.fulfillment_status} />
      </div>
    </Link>
  );
}

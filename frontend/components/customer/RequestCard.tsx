import Link from "next/link";
import { ProductThumb } from "@/components/ProductThumb";
import { StatusBadge } from "@/components/StatusBadge";
import { bdt, when } from "@/lib/format";
import type { ProductRequest } from "@/lib/types";

export function RequestCard({
  item,
  href,
  showCustomer = false,
  showQuote = true,
}: {
  item: ProductRequest;
  href: string;
  showCustomer?: boolean;
  showQuote?: boolean;
}) {
  return (
    <Link href={href} className="card flex flex-wrap items-center justify-between gap-4 p-5 transition hover:border-[#b7cfc4]">
      <div className="flex min-w-0 items-center gap-4">
        <ProductThumb src={item.product_image_url} title={item.product_title || item.product_url} />
        <div className="min-w-0">
          <p className="font-semibold">{item.product_title || item.product_url}</p>
          <p className="text-sm text-muted">
            {showCustomer && item.customer?.full_name ? `${item.customer.full_name} · ` : ""}
            {item.store_name || "European store"} · {when(item.created_at)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {showQuote && item.latest_quote ? <strong>{bdt(item.latest_quote.total_bdt)}</strong> : null}
        <StatusBadge value={item.status} />
      </div>
    </Link>
  );
}

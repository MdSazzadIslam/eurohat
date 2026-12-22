import { labelize } from "@/lib/format";

const tones: Record<string, string> = {
  submitted: "bg-[#f4ead0] text-[#7a5a16]",
  quoting: "bg-[#f4ead0] text-[#7a5a16]",
  quoted: "bg-[#dceee6] text-[#0f5a43]",
  sent: "bg-[#dceee6] text-[#0f5a43]",
  accepted: "bg-[#d7eee4] text-[#147a52]",
  paid: "bg-[#d7eee4] text-[#147a52]",
  confirmed: "bg-[#d7eee4] text-[#147a52]",
  purchased: "bg-[#d7eee4] text-[#147a52]",
  pending: "bg-[#f3d8cc] text-[#b8512a]",
  awaiting_payment: "bg-[#f3d8cc] text-[#b8512a]",
  declined: "bg-[#eadfd8] text-[#7a4333]",
  cancelled: "bg-[#eadfd8] text-[#7a4333]",
  shipped: "bg-[#dceee6] text-[#0f5a43]",
  in_batch: "bg-[#dceee6] text-[#0f5a43]",
  delivered: "bg-[#d7eee4] text-[#147a52]",
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${tones[value] ?? "bg-paper-2 text-ink"}`}
    >
      {labelize(value)}
    </span>
  );
}

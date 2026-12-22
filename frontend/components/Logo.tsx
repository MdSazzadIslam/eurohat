import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest text-white shadow-sm">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3 4.5 7v10L12 21l7.5-4V7L12 3Z" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 12 4.5 7M12 12l7.5-5M12 12v9" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="block text-[1.2rem] font-bold tracking-tight">
          Euro<span className="text-forest">Hat</span>
        </span>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
          Europe to Bangladesh
        </span>
      </span>
    </Link>
  );
}

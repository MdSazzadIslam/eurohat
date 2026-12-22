import Link from "next/link";
import { Logo } from "@/components/Logo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-white">
      <div className="shell grid gap-8 py-10 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm text-muted">
            EuroHat sources European goods for Bangladesh, then ships confirmed orders together.
          </p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-semibold">Start here</p>
          <Link href="/#how" className="block text-muted hover:text-ink">
            How it works
          </Link>
          <Link href="/#pricing" className="block text-muted hover:text-ink">
            Pricing
          </Link>
          <Link href="/register" className="block text-muted hover:text-ink">
            Create an account
          </Link>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-semibold">Before you pay</p>
          <p className="text-muted">Quotes show the full landed BDT total first.</p>
          <p className="text-muted">Sourcing fee + product markup. Duties are estimated before you confirm.</p>
        </div>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import {
  BeautyArt,
  ElectronicsArt,
  FashionArt,
  HeadphonesArt,
  HomeArt,
  LinkArt,
  SportsArt,
} from "@/components/home/CategoryArt";
import { useAuth } from "@/hooks/useAuth";
import { usePricing } from "@/hooks/usePricing";
import { bdt, eur } from "@/lib/format";

const steps = [
  ["01", "Paste a European product link", "Amazon.de, Zalando, MediaMarkt, or any EU shop. We identify the store and capture the listing."],
  ["02", "See the full landed price", "Product cost, markup, sourcing fee, shared freight, duty, VAT, and Dhaka delivery — all in BDT."],
  ["03", "Confirm and pay", "Accept the quote, pay with bKash, Nagad, card, or bank, and we purchase the item in Europe."],
  ["04", "We ship orders together", "Purchased items join a weekly EU–BD batch, clear customs, and arrive at your address."],
];

const categories = [
  ["Electronics", "Phones, audio, laptops", ElectronicsArt],
  ["Fashion", "Shoes, bags, everyday wear", FashionArt],
  ["Home", "Kitchen, decor, appliances", HomeArt],
  ["Beauty", "Skincare and fragrance", BeautyArt],
  ["Sports", "Gear and outdoor kit", SportsArt],
  ["Any EU link", "If the shop can ship in Europe", LinkArt],
] as const;

const heroIdeas = [
  ["Audio", "Headphones from EU shops", HeadphonesArt],
  ["Fashion", "Bags, shoes, everyday wear", FashionArt],
  ["Home", "Kitchen and lifestyle", HomeArt],
  ["Any link", "Paste the listing you found", LinkArt],
] as const;

const trust = [
  ["Know the cost", "Review the landed BDT quote before you confirm."],
  ["Shop across Europe", "Send a link from the store you already trust."],
  ["Personal sourcing", "Ops reviews each listing before quoting."],
  ["Track the request", "Follow the quote, payment, and shared shipment."],
];

export function HomeView() {
  const { user } = useAuth();
  const { data: pricing } = usePricing();
  const requestHref = user ? (user.role === "admin" ? "/admin/requests" : "/requests/new") : "/register";

  return (
    <div>
      <section className="shell py-8 md:py-10">
        <div className="hero grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6 p-7 sm:p-10 lg:p-12">
            <p className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-cream">
              From Europe to Bangladesh
            </p>
            <h1 className="max-w-xl text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
              Shop Europe.
              <span className="block text-gold">Bring it home.</span>
            </h1>
            <p className="max-w-lg text-base text-white/80 sm:text-lg">
              Send a product link and get a personalised landed quote in taka. Confirm only after you see the full BDT
              total, then we source and ship orders together.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={requestHref} className="btn btn-gold">
                Request a product
              </Link>
              <Link href="/#how" className="btn btn-ghost-light">
                How it works
              </Link>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-white/80">
              <span>Free to request</span>
              <span>No upfront payment</span>
              <span>Quote shown before you buy</span>
            </div>
          </div>
          <div className="hero-visual flex items-center p-6 sm:p-8">
            <div className="grid w-full grid-cols-2 gap-3">
              {heroIdeas.map(([title, copy, Art]) => (
                <Link key={title} href={requestHref} className="hero-tile">
                  <Art className="h-16 w-full" />
                  <div>
                    <p className="font-semibold">{title}</p>
                    <p className="mt-1 text-xs text-muted">{copy}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="shell pb-10">
        <div className="card grid gap-6 p-5 sm:grid-cols-2 lg:grid-cols-4 lg:p-6">
          {trust.map(([title, copy]) => (
            <div key={title} className="trust-item">
              <span className="trust-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5 9.2 17 19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-sm text-muted">{copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="shell pb-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="kicker">Common requests</p>
            <h2 className="mt-2 text-3xl">Start with a product idea</h2>
          </div>
          <Link href={requestHref} className="hidden text-sm font-semibold text-forest sm:inline">
            Paste any EU link
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {categories.map(([title, copy, Art]) => (
            <Link key={title} href={requestHref} className="category-chip p-3">
              <Art className="h-[4.6rem] w-full" />
              <div>
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-xs text-muted">{copy}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="how" className="shell pb-12">
        <p className="kicker">How it works</p>
        <h2 className="mt-2 text-3xl">From a European link to a Bangladesh delivery</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {steps.map(([num, title, copy]) => (
            <article key={num} className="card p-6">
              <p className="text-sm font-semibold text-gold">{num}</p>
              <h3 className="mt-2 text-2xl">{title}</h3>
              <p className="mt-3 text-muted">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="pricing" className="shell pb-16">
        <div className="card grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="kicker">Transparent landed pricing</p>
            <h2 className="mt-2 text-3xl sm:text-4xl">You confirm only after seeing the BDT total</h2>
            <p className="mt-4 text-muted">
              Every quote itemises goods, our markup, the sourcing fee, consolidated freight, estimated Bangladesh
              duty and VAT, and last-mile delivery.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex justify-between border-b border-line pb-3">
                <span>Markup</span>
                <strong>{pricing ? `${pricing.markup_percent}%` : "12%"}</strong>
              </li>
              <li className="flex justify-between border-b border-line pb-3">
                <span>Sourcing fee</span>
                <strong>{pricing ? eur(pricing.sourcing_fee_eur) : "€8.00"}</strong>
              </li>
              <li className="flex justify-between border-b border-line pb-3">
                <span>FX</span>
                <strong>{pricing ? `${Number(pricing.fx_eur_bdt).toFixed(2)} BDT/EUR` : "128.50"}</strong>
              </li>
              <li className="flex justify-between">
                <span>Local delivery</span>
                <strong>{pricing ? bdt(pricing.local_delivery_bdt) : "৳180"}</strong>
              </li>
            </ul>
            <p className="mt-4 text-xs text-muted">These desk rates are current settings. Final quotes are estimates until ops confirms the listing.</p>
          </div>
          <div className="rounded-2xl bg-forest p-6 text-white">
            <p className="text-sm uppercase tracking-[0.18em] text-white/70">How EuroHat earns</p>
            <p className="mt-3 text-3xl font-bold">Sourcing fee + markup</p>
            <p className="mt-3 text-white/75">
              Freight, duty, and VAT are pass-through estimates. The sourcing fee covers buying from the European
              store; the markup covers handling and consolidation.
            </p>
            <Link href={requestHref} className="btn btn-gold mt-6">
              Request a quote
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

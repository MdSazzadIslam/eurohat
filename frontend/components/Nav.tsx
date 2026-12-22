"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/hooks/useAuth";

export function Nav() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const links = user
    ? user.role === "admin"
      ? [
          ["/admin", "Ops"],
          ["/admin/requests", "Requests"],
          ["/admin/orders", "Orders"],
          ["/admin/batches", "Batches"],
          ["/admin/pricing", "Pricing"],
        ]
      : [
          ["/dashboard", "Dashboard"],
          ["/requests/new", "New request"],
          ["/orders", "Orders"],
          ["/account", "Account"],
        ]
    : [
        ["/#how", "How it works"],
        ["/#pricing", "Pricing"],
      ];

  const requestHref = user ? (user.role === "admin" ? "/admin/requests" : "/requests/new") : "/register";

  function signOut() {
    logout();
    setOpen(false);
    router.push("/");
  }

  return (
    <div className="sticky top-0 z-20">
      <div className="bg-forest text-[12px] text-white/90">
        <div className="shell flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:justify-between">
          <p>Sourced in Europe. Delivered to Bangladesh.</p>
          <p className="hidden sm:block">No payment required to request a quote</p>
        </div>
      </div>
      <header className="border-b border-line/80 bg-white/90 backdrop-blur">
        <div className="shell flex items-center justify-between gap-4 py-3.5">
          <Logo href={user?.role === "admin" ? "/admin" : "/"} />
          <nav className="hidden items-center gap-5 whitespace-nowrap text-sm font-semibold md:flex">
            {links.map(([href, label]) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={active ? "border-b-2 border-forest pb-1 text-forest" : "text-muted hover:text-ink"}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <>
                <span className="hidden rounded-full bg-paper px-3 py-1.5 text-sm text-muted lg:inline">{user.full_name}</span>
                <button className="btn btn-ghost text-sm" onClick={signOut}>
                  Sign out
                </button>
              </>
            ) : (
              <Link href="/login" className="btn btn-ghost text-sm">
                Sign in
              </Link>
            )}
            <Link href={requestHref} className="btn btn-primary text-sm">
              Request a product
            </Link>
          </div>
          <div className="md:hidden">
            <button className="btn btn-ghost px-3" onClick={() => setOpen((value) => !value)} type="button">
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
        {open ? (
          <div className="border-t border-line px-4 py-4 md:hidden">
            <div className="shell flex flex-col gap-3 text-sm font-semibold">
              {links.map(([href, label]) => (
                <Link key={href} href={href} className="py-1" onClick={() => setOpen(false)}>
                  {label}
                </Link>
              ))}
              {user ? (
                <button className="btn btn-ghost" onClick={signOut}>
                  Sign out
                </button>
              ) : (
                <Link href="/login" className="btn btn-ghost" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
              )}
              <Link href={requestHref} className="btn btn-primary" onClick={() => setOpen(false)}>
                Request a product
              </Link>
            </div>
          </div>
        ) : null}
      </header>
    </div>
  );
}

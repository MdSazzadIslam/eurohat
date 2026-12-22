"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";

export function Guard({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: "customer" | "admin";
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else if (role && user.role !== role) router.replace(user.role === "admin" ? "/admin" : "/dashboard");
  }, [loading, user, role, router]);

  if (loading || !user || (role && user.role !== role)) {
    return <div className="shell py-20 text-muted">Loading your workspace…</div>;
  }
  return <>{children}</>;
}

"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { setToken } from "./api";
import type { User } from "./types";
import { getMe, loginRequest, registerRequest } from "@/services/auth";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: Record<string, string>) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function readSession(): Promise<User | null> {
  try {
    return await getMe();
  } catch {
    setToken(null);
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const me = await readSession();
    setUser(me);
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void readSession().then((me) => {
      if (cancelled) return;
      setUser(me);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      refresh,
      async login(email, password) {
        const result = await loginRequest(email, password);
        queryClient.clear();
        setToken(result.access_token);
        setUser(result.user);
        return result.user;
      },
      async register(payload) {
        const result = await registerRequest(payload);
        queryClient.clear();
        setToken(result.access_token);
        setUser(result.user);
        return result.user;
      },
      logout() {
        queryClient.clear();
        setToken(null);
        setUser(null);
      },
    }),
    [user, loading, refresh, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

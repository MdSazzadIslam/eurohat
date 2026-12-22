import { api } from "@/lib/api";
import type { User } from "@/lib/types";

type AuthResponse = { access_token: string; user: User };

export function loginRequest(email: string, password: string) {
  return api<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function registerRequest(payload: Record<string, string>) {
  return api<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getMe() {
  return api<User>("/api/auth/me");
}

export function updateMe(payload: Record<string, string>) {
  return api<User>("/api/auth/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

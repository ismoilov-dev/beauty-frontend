import { apiFetch } from "./client";
import type { AuthOut, UserOut } from "./types";

export const login = (initData: string) =>
  apiFetch<AuthOut>("/api/auth/telegram", { method: "POST", body: { init_data: initData }, auth: false });
export const getMe = () => apiFetch<UserOut>("/api/me");
export const updateMe = (data: { first_name?: string; last_name?: string | null; phone?: string | null }) =>
  apiFetch<UserOut>("/api/me", { method: "PATCH", body: data });

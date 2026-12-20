import { apiFetch, qs } from "./client";
import type { Page, SuperLoginOut, SuperUserOut } from "./types";

export const superadmin = {
  login: (email: string, password: string) =>
    apiFetch<SuperLoginOut>("/api/superadmin/login", { method: "POST", body: { email, password }, auth: false }),
  users: (token: string, params: { q?: string; page: number; limit: number }) =>
    apiFetch<Page<SuperUserOut>>(`/api/superadmin/users${qs(params)}`, { bearer: token }),
};

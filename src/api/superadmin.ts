import { apiFetch, qs } from "./client";
import type { Page, SuperLoginOut, SuperMeOut, SuperRequestOut, SuperUserOut } from "./types";

export const superadmin = {
  google: (idToken: string) =>
    apiFetch<SuperLoginOut>("/api/superadmin/google", { method: "POST", body: { id_token: idToken }, auth: false }),
  me: (token: string) => apiFetch<SuperMeOut>("/api/superadmin/me", { bearer: token }),
  users: (token: string, params: { q?: string; page: number; limit: number }) =>
    apiFetch<Page<SuperUserOut>>(`/api/superadmin/users${qs(params)}`, { bearer: token }),
  requests: (token: string, status?: string) =>
    apiFetch<SuperRequestOut[]>(`/api/superadmin/requests${qs({ status })}`, { bearer: token }),
  approve: (token: string, id: number) =>
    apiFetch<SuperRequestOut>(`/api/superadmin/requests/${id}/approve`, { method: "POST", bearer: token }),
  reject: (token: string, id: number) =>
    apiFetch<SuperRequestOut>(`/api/superadmin/requests/${id}/reject`, { method: "POST", bearer: token }),
};

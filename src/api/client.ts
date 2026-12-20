import { texts } from "../texts";
import { getTg } from "../telegram/webapp";
import { useSession } from "../store/session";
import type { ApiErrorBody, AuthOut } from "./types";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields: Record<string, string> | null = null,
  ) { super(message); }
}

const BASE = import.meta.env.VITE_API_URL as string;

interface Opts { method?: string; body?: unknown; form?: FormData; auth?: boolean; bearer?: string }

async function parseError(res: Response): Promise<ApiError> {
  let data: unknown;
  try { data = await res.json(); } catch { return new ApiError(res.status, "network", texts.errors.network); }
  const detail = (data as { detail?: unknown } | null)?.detail;
  if (Array.isArray(detail)) {
    const fields: Record<string, string> = {};
    for (const d of detail as { loc: (string | number)[]; msg: string }[]) fields[d.loc.slice(1).join(".")] = d.msg;
    return new ApiError(422, "validation_error", texts.errors.validation, fields);
  }
  if (detail && typeof detail === "object") {
    const b = detail as Partial<ApiErrorBody>;
    return new ApiError(res.status, b.code ?? "error", b.message ?? texts.errors.unknown, b.fields ?? null);
  }
  return new ApiError(res.status, "error", texts.errors.unknown);
}

async function rawFetch(path: string, opts: Opts): Promise<Response> {
  // Faqat `npm run dev` da va Telegram'siz: soxta API (production'da bu blok olib tashlanadi)
  if (import.meta.env.DEV && !getTg()?.initData) {
    const { mockResponse } = await import("../dev/mock");
    return mockResponse(path, opts);
  }
  const headers: Record<string, string> = {};
  if (opts.auth !== false) {
    const t = opts.bearer ?? useSession.getState().token;
    if (t) headers.Authorization = `Bearer ${t}`;
  }
  let body: BodyInit | undefined;
  if (opts.form) body = opts.form;
  else if (opts.body !== undefined) { body = JSON.stringify(opts.body); headers["Content-Type"] = "application/json"; }
  try {
    return await fetch(BASE + path, { method: opts.method ?? "GET", headers, body });
  } catch {
    throw new ApiError(0, "network", texts.errors.network);
  }
}

export async function relogin(): Promise<boolean> {
  const initData = getTg()?.initData;
  if (!initData) return false;
  const res = await rawFetch("/api/auth/telegram", { method: "POST", body: { init_data: initData }, auth: false });
  if (!res.ok) return false;
  const data = (await res.json()) as AuthOut;
  useSession.getState().set(data.access_token, data.user);
  return true;
}

async function request(path: string, opts: Opts): Promise<Response> {
  let res = await rawFetch(path, opts);
  if (res.status === 401 && opts.auth !== false && !opts.bearer) {
    if (await relogin()) res = await rawFetch(path, opts);
    if (res.status === 401) { useSession.getState().setLoggedOut(); throw await parseError(res); }
  }
  if (!res.ok) {
    const err = await parseError(res);
    if (err.status === 403 && err.code === "user_blocked") useSession.getState().setBlocked();
    throw err;
  }
  return res;
}

export async function apiFetch<T>(path: string, opts: Opts = {}): Promise<T> {
  const res = await request(path, opts);
  if (res.status === 204) return undefined as T;
  try { return (await res.json()) as T; } catch { throw new ApiError(0, "network", texts.errors.network); }
}

export async function apiBlob(path: string): Promise<Blob> {
  const res = await request(path, {});
  return res.blob();
}

export function qs(params: Record<string, string | number | boolean | undefined | string[]>): string {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === "") continue;
    if (Array.isArray(v)) v.forEach((x) => u.append(k, x));
    else u.append(k, String(v));
  }
  const s = u.toString();
  return s ? `?${s}` : "";
}

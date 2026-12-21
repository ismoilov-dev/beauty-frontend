import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { superadmin } from "../../api/superadmin";
import { ApiError } from "../../api/client";
import { useDebounced } from "../../hooks/useDebounced";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { formatDate } from "../../lib/format";
import { inputCls } from "../../components/Field";
import { Skeleton } from "../../components/Skeleton";
import { ErrorState } from "../../components/ErrorState";
import { EmptyState } from "../../components/EmptyState";
import { texts } from "../../texts";

const T = texts.superadmin;

type GoogleId = {
  initialize: (c: { client_id: string; callback: (r: { credential: string }) => void }) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
};
const GSI = "https://accounts.google.com/gsi/client";
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

function loadGsi(): Promise<GoogleId> {
  const get = () => (window as unknown as { google?: { accounts: { id: GoogleId } } }).google?.accounts.id;
  const ready = get();
  if (ready) return Promise.resolve(ready);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = GSI; s.async = true;
    s.onload = () => { const g = get(); if (g) resolve(g); else reject(new Error("gsi")); };
    s.onerror = () => reject(new Error("gsi"));
    document.head.appendChild(s);
  });
}

interface Session { token: string; isOwner: boolean }

function Login({ onSession }: { onSession: (s: Session) => void }) {
  const btn = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState(CLIENT_ID ? "" : T.noClientId);

  useEffect(() => {
    if (!CLIENT_ID) return;
    let alive = true;
    loadGsi().then((g) => {
      if (!alive || !btn.current) return;
      g.initialize({
        client_id: CLIENT_ID,
        callback: (r) => {
          setMsg("");
          superadmin.google(r.credential).then((res) => {
            if (res.status === "approved" && res.access_token) onSession({ token: res.access_token, isOwner: res.is_owner });
            else setMsg(res.status === "pending" ? T.pending : T.rejected);
          }).catch((e) => setMsg(e instanceof ApiError && e.status > 0 ? (e.status === 403 ? T.googleDenied : e.message) : texts.errors.network));
        },
      });
      g.renderButton(btn.current, { theme: "outline", size: "large", text: "signin_with", width: 280 });
    }).catch(() => { if (alive) setMsg(T.googleFail); });
    return () => { alive = false; };
  }, [onSession]);

  return (
    <div className="mx-auto mt-16 max-w-[360px] space-y-4 p-4 text-center">
      <h1 className="font-serif text-[28px] font-semibold">{T.title}</h1>
      <div ref={btn} className="flex justify-center" />
      {msg && <p className="text-small text-hint">{msg}</p>}
    </div>
  );
}

const STATUSES = ["pending", "approved", "rejected"] as const;

function Requests({ token }: { token: string }) {
  const qc = useQueryClient();
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("pending");
  const query = useQuery({ queryKey: ["superadmin-requests", status], queryFn: () => superadmin.requests(token, status), retry: false });
  const act = useMutation({
    mutationFn: ({ id, kind }: { id: number; kind: "approve" | "reject" }) => superadmin[kind](token, id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["superadmin-requests"] }),
  });
  const items = query.data ?? [];
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {STATUSES.map((s) => (
          <button key={s} type="button" onClick={() => setStatus(s)}
            className={`min-h-[40px] rounded-full px-3 text-small ${s === status ? "bg-accent text-accent-text" : "bg-bg text-hint shadow-sm"}`}>{T.st[s]}</button>
        ))}
      </div>
      {query.isPending ? [0, 1].map((i) => <Skeleton key={i} className="h-16" />)
        : query.isError ? <ErrorState onRetry={() => void query.refetch()} />
        : items.length === 0 ? <EmptyState text={T.emptyRequests} />
        : items.map((r) => (
          <div key={r.id} className="space-y-2 rounded-2xl bg-bg p-4 shadow-sm">
            <div className="font-bold">{r.name ?? r.email}</div>
            <div className="text-small text-hint">{r.email} · {formatDate(r.created_at)}</div>
            <div className="flex gap-2">
              {r.status !== "approved" && <button type="button" disabled={act.isPending} onClick={() => act.mutate({ id: r.id, kind: "approve" })} className="min-h-[40px] flex-1 rounded-xl bg-accent text-accent-text disabled:opacity-60">{T.approve}</button>}
              {r.status !== "rejected" && <button type="button" disabled={act.isPending} onClick={() => act.mutate({ id: r.id, kind: "reject" })} className="min-h-[40px] flex-1 rounded-xl bg-bg text-link shadow-sm disabled:opacity-60">{r.status === "approved" ? T.revoke : T.reject}</button>}
            </div>
          </div>
        ))}
    </div>
  );
}

function Users({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [search, setSearch] = useState("");
  const q = useDebounced(search.trim());
  const query = useInfiniteQuery({
    queryKey: ["superadmin-users", q],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => superadmin.users(token, { q: q || undefined, page: pageParam, limit: 20 }),
    getNextPageParam: (l) => (l.page * l.limit < l.total ? l.page + 1 : undefined),
    retry: false,
  });
  const sentinel = useInfiniteScroll(query.hasNextPage, query.isFetchingNextPage, () => void query.fetchNextPage());
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];
  const total = query.data?.pages[0]?.total ?? 0;
  const expired = query.error instanceof ApiError && (query.error.status === 401 || query.error.status === 403);

  if (expired) { onLogout(); return null; }

  return (
    <div className="space-y-3">
      <h1 className="font-serif text-[24px] font-semibold">{T.users}{query.data ? ` (${total})` : ""}</h1>
      <input className={inputCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={T.search} />
      {query.isPending ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)
        : query.isError ? <ErrorState onRetry={() => void query.refetch()} />
        : items.length === 0 ? <EmptyState text={T.empty} />
        : (
          <div className="space-y-2">
            {items.map((u) => (
              <div key={u.id} className="space-y-1 rounded-2xl bg-bg p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate font-bold">{u.first_name} {u.last_name ?? ""}</span>
                  {u.role === "admin" && <span className="rounded-full bg-accent px-2 text-[12px] text-accent-text">admin</span>}
                </div>
                <div className="text-small text-hint">
                  {u.username ? `@${u.username}` : T.noUsername} · {u.phone ?? T.noPhone}
                </div>
                <div className="flex justify-between text-small text-hint">
                  <span>ID: {u.telegram_id} · {formatDate(u.created_at)}</span>
                  <span className="text-text">{u.orders_count} {T.ordersCount}</span>
                </div>
              </div>
            ))}
            <div ref={sentinel} className="h-8" />
          </div>
        )}
    </div>
  );
}

// Token faqat xotirada: sahifa yangilansa qayta kirish kerak.
export default function SuperAdminApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [tab, setTab] = useState<"users" | "requests">("users");
  if (!session) return <Login onSession={setSession} />;
  const logout = () => setSession(null);
  return (
    <div className="mx-auto max-w-[720px] space-y-3 p-3">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button type="button" onClick={() => setTab("users")} className={`min-h-[40px] rounded-full px-3 text-small ${tab === "users" ? "bg-accent text-accent-text" : "bg-bg text-hint shadow-sm"}`}>{T.tabUsers}</button>
          {session.isOwner && <button type="button" onClick={() => setTab("requests")} className={`min-h-[40px] rounded-full px-3 text-small ${tab === "requests" ? "bg-accent text-accent-text" : "bg-bg text-hint shadow-sm"}`}>{T.tabRequests}</button>}
        </div>
        <button type="button" onClick={logout} className="flex min-h-[44px] items-center gap-1.5 text-link"><LogOut size={18} />{T.logout}</button>
      </div>
      {tab === "users" || !session.isOwner ? <Users token={session.token} onLogout={logout} /> : <Requests token={session.token} />}
    </div>
  );
}

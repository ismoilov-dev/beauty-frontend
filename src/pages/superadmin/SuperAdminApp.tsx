import { useState, type FormEvent } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { superadmin } from "../../api/superadmin";
import { ApiError } from "../../api/client";
import { useDebounced } from "../../hooks/useDebounced";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { formatDate } from "../../lib/format";
import { Field, inputCls } from "../../components/Field";
import { Skeleton } from "../../components/Skeleton";
import { ErrorState } from "../../components/ErrorState";
import { EmptyState } from "../../components/EmptyState";
import { texts } from "../../texts";

const T = texts.superadmin;

function Login({ onToken }: { onToken: (t: string) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await superadmin.login(email.trim(), password);
      onToken(r.access_token);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? T.wrong : texts.errors.network);
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={(e) => void submit(e)} className="mx-auto mt-16 max-w-[360px] space-y-4 p-4">
      <h1 className="font-serif text-[28px] font-semibold">{T.title}</h1>
      <Field label={T.email}><input className={inputCls} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
      <Field label={T.password} error={error}><input className={inputCls} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
      <button type="submit" disabled={busy} className="min-h-[48px] w-full rounded-xl bg-accent font-medium text-accent-text disabled:opacity-60">{busy ? "..." : T.login}</button>
    </form>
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
    <div className="mx-auto max-w-[720px] space-y-3 p-3">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-[24px] font-semibold">{T.users}{query.data ? ` (${total})` : ""}</h1>
        <button type="button" onClick={onLogout} className="flex min-h-[44px] items-center gap-1.5 text-link"><LogOut size={18} />{T.logout}</button>
      </div>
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
  const [token, setToken] = useState<string | null>(null);
  return token ? <Users token={token} onLogout={() => setToken(null)} /> : <Login onToken={setToken} />;
}

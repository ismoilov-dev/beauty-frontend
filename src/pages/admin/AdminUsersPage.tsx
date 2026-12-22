import { useState } from "react";
import type { MouseEvent } from "react";
import { texts } from "../../texts";
import { useAdminUsers } from "../../hooks/useAdmin";
import { useDebounced } from "../../hooks/useDebounced";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { formatDate, formatNumber } from "../../lib/format";
import { getTg } from "../../telegram/webapp";
import { Skeleton } from "../../components/Skeleton";
import { EmptyState } from "../../components/EmptyState";
import { ErrorState } from "../../components/ErrorState";
import { inputCls } from "../../components/Field";

const T = texts.admin;

// Telegram ichida t.me havolasini Mini App'ni yopmasdan ochish
function openProfile(e: MouseEvent<HTMLAnchorElement>, username: string) {
  const tg = getTg();
  if (!tg) return;
  e.preventDefault();
  tg.openTelegramLink(`https://t.me/${username}`);
}

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const q = useDebounced(search.trim());
  const query = useAdminUsers(q);
  const sentinel = useInfiniteScroll(query.hasNextPage, query.isFetchingNextPage, () => void query.fetchNextPage());
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];
  const total = query.data?.pages[0]?.total;

  return (
    <div className="space-y-3 p-3">
      <div className="flex items-baseline justify-between">
        <h1 className="text-title font-bold">{T.users}</h1>
        {total !== undefined && <span className="text-title font-bold text-accent">{formatNumber(total)}</span>}
      </div>
      <input className={inputCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={T.usersSearch} />
      {query.isPending ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)
        : query.isError ? <ErrorState onRetry={() => void query.refetch()} />
        : items.length === 0 ? <EmptyState text={T.usersEmpty} />
        : (
          <div className="space-y-3">
            {items.map((u) => (
              <div key={u.id} className="space-y-1 rounded-2xl bg-bg p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate font-bold">{u.first_name} {u.last_name ?? ""}</span>
                  {u.role === "admin" && <span className="shrink-0 rounded-full bg-accent px-2 text-[12px] text-accent-text">admin</span>}
                </div>
                <div className="flex flex-wrap gap-x-3 text-small">
                  {u.username
                    ? <a href={`https://t.me/${u.username}`} onClick={(e) => openProfile(e, u.username as string)} className="min-h-[32px] leading-[32px] text-link">@{u.username}</a>
                    : <span className="leading-[32px] text-hint">{T.noUsername}</span>}
                  {u.phone
                    ? <a href={`tel:${u.phone}`} className="min-h-[32px] leading-[32px] text-link">{u.phone}</a>
                    : <span className="leading-[32px] text-hint">{T.noPhone}</span>}
                </div>
                <div className="flex justify-between text-small text-hint">
                  <span>{T.joined}: {formatDate(u.created_at)}</span>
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

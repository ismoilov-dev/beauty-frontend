import { useState } from "react";
import { Link } from "react-router-dom";
import { texts } from "../../texts";
import { STATUS_GROUPS } from "../../constants";
import { useAdminOrders } from "../../hooks/useAdmin";
import { useDebounced } from "../../hooks/useDebounced";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { formatDate, formatMoney } from "../../lib/format";
import { StatusBadge } from "../../components/StatusBadge";
import { Skeleton } from "../../components/Skeleton";
import { EmptyState } from "../../components/EmptyState";
import { ErrorState } from "../../components/ErrorState";
import { inputCls } from "../../components/Field";

export default function AdminOrdersPage() {
  const [group, setGroup] = useState("waiting");
  const [search, setSearch] = useState("");
  const q = useDebounced(search.trim());
  const statuses = STATUS_GROUPS.find((g) => g.key === group)?.statuses ?? [];
  const query = useAdminOrders(statuses, q);
  const sentinel = useInfiniteScroll(query.hasNextPage, query.isFetchingNextPage, () => void query.fetchNextPage());
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-3 p-3">
      <input className={inputCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={texts.admin.ordersSearch} />
      <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3">
        {STATUS_GROUPS.map((g) => (
          <button key={g.key} type="button" onClick={() => setGroup(g.key)}
            className={`min-h-[40px] shrink-0 rounded-full px-4 text-small font-medium ${group === g.key ? "bg-accent text-accent-text" : "bg-bg shadow-sm"}`}>{g.label}</button>
        ))}
      </div>
      {query.isPending ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)
        : query.isError ? <ErrorState onRetry={() => void query.refetch()} />
        : items.length === 0 ? <EmptyState text={texts.empty.noOrders} />
        : (
          <div className="space-y-3">
            {items.map((o) => (
              <Link key={o.id} to={`/admin/orders/${o.id}`} className="block min-h-[44px] space-y-2 rounded-2xl bg-bg p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate font-bold">#{o.id} · {o.customer_name}</span>
                  <StatusBadge status={o.status} label={o.status_label} />
                </div>
                <div className="flex justify-between text-small text-hint"><span>{formatDate(o.created_at)}</span><span className="text-text">{formatMoney(o.total)}</span></div>
              </Link>
            ))}
            <div ref={sentinel} className="h-8" />
          </div>
        )}
    </div>
  );
}

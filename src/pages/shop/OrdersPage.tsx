import { Link } from "react-router-dom";
import { texts } from "../../texts";
import { useMyOrders } from "../../hooks/useShop";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { formatDay, formatMoney } from "../../lib/format";
import { StatusBadge } from "../../components/StatusBadge";
import { Skeleton } from "../../components/Skeleton";
import { EmptyState } from "../../components/EmptyState";
import { ErrorState } from "../../components/ErrorState";

export default function OrdersPage() {
  const q = useMyOrders();
  const sentinel = useInfiniteScroll(q.hasNextPage, q.isFetchingNextPage, () => void q.fetchNextPage());
  if (q.isPending) return <div className="space-y-3 p-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>;
  if (q.isError) return <ErrorState onRetry={() => void q.refetch()} />;
  const items = q.data.pages.flatMap((p) => p.items);
  if (items.length === 0) return <EmptyState text={texts.orders.empty} linkText={texts.cart.toCatalog} to="/" />;
  return (
    <div className="space-y-3 p-3">
      {items.map((o) => (
        <Link key={o.id} to={`/orders/${o.id}`} className="block min-h-[44px] space-y-2 rounded-2xl bg-bg p-4 shadow-sm active:opacity-80">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold">{texts.orders.order} #{o.id}</span>
            <StatusBadge status={o.status} label={o.status_label} />
          </div>
          <div className="flex justify-between text-small text-hint">
            <span>{formatDay(o.created_at)} · {o.items_count} {texts.orders.count}</span>
            <span className="text-text">{formatMoney(o.total)}</span>
          </div>
        </Link>
      ))}
      <div ref={sentinel} className="h-8" />
    </div>
  );
}

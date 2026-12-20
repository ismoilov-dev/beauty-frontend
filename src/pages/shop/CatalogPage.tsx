import { useState } from "react";
import { texts } from "../../texts";
import { useCategories, useProducts, useShopInfo } from "../../hooks/useShop";
import { useDebounced } from "../../hooks/useDebounced";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { ProductCard } from "../../components/ProductCard";
import { Skeleton } from "../../components/Skeleton";
import { EmptyState } from "../../components/EmptyState";
import { ErrorState } from "../../components/ErrorState";
import { inputCls } from "../../components/Field";

export default function CatalogPage() {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<number | undefined>();
  const debounced = useDebounced(search.trim());
  const q = debounced.length >= 2 ? debounced : "";
  const shop = useShopInfo();
  const cats = useCategories();
  const products = useProducts(cat, q);
  const sentinel = useInfiniteScroll(products.hasNextPage, products.isFetchingNextPage, () => void products.fetchNextPage());
  const items = products.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-3 p-3">
      {shop.data && !shop.data.ordering_enabled && (
        <div className="rounded-xl bg-bg-2 px-3 py-2 text-small text-hint">{texts.catalog.orderingOff}</div>
      )}
      <input className={inputCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={texts.catalog.search} />
      <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3">
        {[{ id: undefined, name: texts.catalog.all }, ...(cats.data ?? [])].map((c) => (
          <button
            key={c.id ?? "all"} type="button" onClick={() => setCat(c.id)}
            className={`min-h-[44px] shrink-0 rounded-full px-4 ${cat === c.id ? "bg-accent text-accent-text" : "bg-bg-2"}`}
          >
            {c.name}
          </button>
        ))}
      </div>
      {products.isPending ? (
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4]" />)}
        </div>
      ) : products.isError ? (
        <ErrorState onRetry={() => void products.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState text={texts.catalog.empty} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          <div ref={sentinel} className="h-8" />
        </>
      )}
    </div>
  );
}

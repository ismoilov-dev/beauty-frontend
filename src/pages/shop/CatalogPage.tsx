import { useState } from "react";
import { Search } from "lucide-react";
import { texts } from "../../texts";
import { BrandHeader } from "../../components/BrandHeader";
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
    <div className="pb-3">
      <BrandHeader>
        {shop.data && !shop.data.ordering_enabled && (
          <div className="rounded-xl bg-[#FFF3CD] px-3 py-2 text-small text-[#5C4A00]">{texts.catalog.orderingOff}</div>
        )}
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-hint" />
          <input className={`${inputCls} border-transparent pl-10 text-text`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={texts.catalog.search} />
        </div>
      </BrandHeader>
      <div className="no-scrollbar sticky top-0 z-10 flex gap-2 overflow-x-auto bg-bg-2 px-3 py-3">
        {[{ id: undefined, name: texts.catalog.all }, ...(cats.data ?? [])].map((c) => (
          <button
            key={c.id ?? "all"} type="button" onClick={() => setCat(c.id)}
            className={`min-h-[40px] shrink-0 rounded-full px-4 text-small font-medium ${cat === c.id ? "bg-accent text-accent-text" : "bg-bg text-text shadow-sm"}`}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="px-3 pt-1">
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
    </div>
  );
}

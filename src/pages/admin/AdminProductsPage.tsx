import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { texts } from "../../texts";
import { admin } from "../../api/admin";
import type { Page, ProductAdminOut } from "../../api/types";
import { useAdminProducts } from "../../hooks/useAdmin";
import { useDebounced } from "../../hooks/useDebounced";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { PrimaryAction } from "../../telegram/MainButton";
import { formatMoney } from "../../lib/format";
import { ImageBox } from "../../components/ImageBox";
import { Switch } from "../../components/Switch";
import { Skeleton } from "../../components/Skeleton";
import { EmptyState } from "../../components/EmptyState";
import { ErrorState } from "../../components/ErrorState";
import { inputCls } from "../../components/Field";
import { toast } from "../../components/Toast";

export default function AdminProductsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const q = useDebounced(search.trim());
  const query = useAdminProducts(q.length >= 2 ? q : "");
  const sentinel = useInfiniteScroll(query.hasNextPage, query.isFetchingNextPage, () => void query.fetchNextPage());
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];

  const toggle = useMutation({
    mutationFn: ({ id, v }: { id: number; v: boolean }) => admin.updateProduct(id, { is_visible: v }),
    onMutate: async ({ id, v }) => {
      await qc.cancelQueries({ queryKey: ["admin-products"] });
      const prev = qc.getQueriesData<InfiniteData<Page<ProductAdminOut>>>({ queryKey: ["admin-products"] });
      qc.setQueriesData<InfiniteData<Page<ProductAdminOut>>>({ queryKey: ["admin-products"] }, (d) =>
        d && { ...d, pages: d.pages.map((p) => ({ ...p, items: p.items.map((i) => (i.id === id ? { ...i, is_visible: v } : i)) })) });
      return { prev };
    },
    onError: (e, _v, ctx) => { ctx?.prev.forEach(([k, d]) => qc.setQueryData(k, d)); toast(e.message); },
    onSettled: () => { void qc.invalidateQueries({ queryKey: ["products"] }); },
  });

  return (
    <div className="space-y-3 p-3">
      <input className={inputCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={texts.admin.searchProducts} />
      {query.isPending ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)
        : query.isError ? <ErrorState onRetry={() => void query.refetch()} />
        : items.length === 0 ? <EmptyState text={texts.empty.noProducts} />
        : (
          <div className="divide-y divide-hint/10 rounded-2xl bg-bg px-3 shadow-sm">
            {items.map((p) => (
              <Link key={p.id} to={`/admin/products/${p.id}`} className={`flex min-h-[64px] items-center gap-3 py-2 ${p.is_visible ? "" : "opacity-50"}`}>
                <ImageBox src={p.main_image?.url} className="w-14 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="truncate">{p.name}</div>
                  {p.volume && <div className="text-small text-hint">{p.volume}</div>}
                  <div className="text-small">{formatMoney(p.price)}</div>
                </div>
                <Switch checked={p.is_visible} label={texts.admin.visible} onChange={(v) => toggle.mutate({ id: p.id, v })} />
              </Link>
            ))}
            <div ref={sentinel} className="h-8" />
          </div>
        )}
      <PrimaryAction text={texts.admin.addProduct} onClick={() => navigate("/admin/products/new")} />
    </div>
  );
}

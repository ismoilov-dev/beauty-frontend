import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { getCategories, getProduct, getProducts, getShopInfo } from "../api/catalog";
import { getMyOrder, getMyOrders } from "../api/orders";
import { LIMITS } from "../constants";

export const useShopInfo = () => useQuery({ queryKey: ["shop-info"], queryFn: getShopInfo, staleTime: 60_000 });
export const useCategories = () => useQuery({ queryKey: ["categories"], queryFn: getCategories, staleTime: 60_000 });
export const useProduct = (id: number) => useQuery({ queryKey: ["product", id], queryFn: () => getProduct(id) });

export function useProducts(category_id: number | undefined, q: string) {
  return useInfiniteQuery({
    queryKey: ["products", category_id, q],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getProducts({ category_id, q: q || undefined, page: pageParam, limit: LIMITS.pageSize }),
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}

export function useMyOrders() {
  return useInfiniteQuery({
    queryKey: ["my-orders"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getMyOrders(pageParam),
    getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1 : undefined),
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => getMyOrder(id),
    refetchInterval: (q) => {
      const s = q.state.data?.status;
      return s === "delivered" || s === "cancelled" ? false : 30_000;
    },
  });
}

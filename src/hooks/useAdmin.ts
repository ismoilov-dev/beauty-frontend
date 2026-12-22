import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { admin } from "../api/admin";
import type { OrderStatus } from "../api/types";
import { LIMITS } from "../constants";

export const useAdminStats = () => useQuery({ queryKey: ["admin-stats"], queryFn: admin.getStats });
export const useAdminCategories = () => useQuery({ queryKey: ["admin-categories"], queryFn: admin.getCategories });
export const useAdminSettings = () => useQuery({ queryKey: ["admin-settings"], queryFn: admin.getSettings });
export const useAdminProduct = (id: number | null) =>
  useQuery({ queryKey: ["admin-product", id], queryFn: () => admin.getProduct(id as number), enabled: id !== null });
export const useAdminOrder = (id: number) => useQuery({ queryKey: ["admin-order", id], queryFn: () => admin.getOrder(id) });

export function useAdminProducts(q: string) {
  return useInfiniteQuery({
    queryKey: ["admin-products", q],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => admin.getProducts({ q: q || undefined, page: pageParam, limit: LIMITS.pageSize }),
    getNextPageParam: (l) => (l.page * l.limit < l.total ? l.page + 1 : undefined),
  });
}

export function useAdminOrders(statuses: readonly OrderStatus[], q: string) {
  return useInfiniteQuery({
    queryKey: ["admin-orders", statuses, q],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      admin.getOrders({ status: statuses.length ? statuses : undefined, q: q || undefined, page: pageParam, limit: LIMITS.pageSize }),
    getNextPageParam: (l) => (l.page * l.limit < l.total ? l.page + 1 : undefined),
  });
}

export function useAdminUsers(q: string) {
  return useInfiniteQuery({
    queryKey: ["admin-users", q],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => admin.getUsers({ q: q || undefined, page: pageParam, limit: LIMITS.pageSize }),
    getNextPageParam: (l) => (l.page * l.limit < l.total ? l.page + 1 : undefined),
  });
}

import { apiFetch, qs } from "./client";
import type { OrderCreateIn, OrderListItem, OrderOut, Page } from "./types";

export const createOrder = (data: OrderCreateIn) => apiFetch<OrderOut>("/api/orders", { method: "POST", body: data });
export const getMyOrders = (page: number) => apiFetch<Page<OrderListItem>>(`/api/orders${qs({ page, limit: 20 })}`);
export const getMyOrder = (id: number) => apiFetch<OrderOut>(`/api/orders/${id}`);
export const uploadReceipt = (id: number, file: File) => {
  const form = new FormData();
  form.append("file", file);
  return apiFetch<OrderOut>(`/api/orders/${id}/receipt`, { method: "POST", form });
};
export const cancelOrder = (id: number, reason?: string) =>
  apiFetch<OrderOut>(`/api/orders/${id}/cancel`, { method: "POST", body: { reason: reason ?? null } });

import { apiBlob, apiFetch, qs } from "./client";
import type {
  Availability, CategoryAdminOut, CategoryIn, OrderAdminListItem, OrderAdminOut, OrderStatus, Page,
  ProductAdminOut, ProductIn, ProductPatch, ShopSettings, StatsOut, StatusChangeIn, SuperUserOut, UploadOut,
} from "./types";

export const admin = {
  uploadImage: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return apiFetch<UploadOut>("/api/admin/uploads", { method: "POST", form });
  },
  getCategories: () => apiFetch<CategoryAdminOut[]>("/api/admin/categories"),
  createCategory: (d: CategoryIn) => apiFetch<CategoryAdminOut>("/api/admin/categories", { method: "POST", body: d }),
  updateCategory: (id: number, d: CategoryIn) => apiFetch<CategoryAdminOut>(`/api/admin/categories/${id}`, { method: "PUT", body: d }),
  deleteCategory: (id: number) => apiFetch<void>(`/api/admin/categories/${id}`, { method: "DELETE" }),
  getProducts: (p: { category_id?: number; q?: string; is_visible?: boolean; availability?: Availability; page?: number; limit?: number }) =>
    apiFetch<Page<ProductAdminOut>>(`/api/admin/products${qs(p)}`),
  getProduct: (id: number) => apiFetch<ProductAdminOut>(`/api/admin/products/${id}`),
  createProduct: (d: ProductIn) => apiFetch<ProductAdminOut>("/api/admin/products", { method: "POST", body: d }),
  updateProduct: (id: number, d: ProductPatch) => apiFetch<ProductAdminOut>(`/api/admin/products/${id}`, { method: "PATCH", body: d }),
  deleteProduct: (id: number) => apiFetch<{ deleted: boolean; hidden: boolean }>(`/api/admin/products/${id}`, { method: "DELETE" }),
  getOrders: (p: { status?: readonly OrderStatus[]; q?: string; page?: number; limit?: number }) =>
    apiFetch<Page<OrderAdminListItem>>(`/api/admin/orders${qs({ ...p, status: p.status ? [...p.status] : undefined })}`),
  getOrder: (id: number) => apiFetch<OrderAdminOut>(`/api/admin/orders/${id}`),
  changeStatus: (id: number, d: StatusChangeIn) => apiFetch<OrderAdminOut>(`/api/admin/orders/${id}/status`, { method: "PATCH", body: d }),
  setNote: (id: number, note: string) => apiFetch<OrderAdminOut>(`/api/admin/orders/${id}/note`, { method: "PATCH", body: { admin_note: note } }),
  getReceiptBlobUrl: async (id: number) => URL.createObjectURL(await apiBlob(`/api/admin/orders/${id}/receipt`)),
  getUsers: (p: { q?: string; page?: number; limit?: number }) => apiFetch<Page<SuperUserOut>>(`/api/admin/users${qs(p)}`),
  getStats: () => apiFetch<StatsOut>("/api/admin/stats"),
  getSettings: () => apiFetch<ShopSettings>("/api/admin/settings"),
  saveSettings: (d: ShopSettings) => apiFetch<ShopSettings>("/api/admin/settings", { method: "PUT", body: d }),
};

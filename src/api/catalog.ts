import { apiFetch, qs } from "./client";
import type { Availability, CategoryOut, Page, ProductListItem, ProductOut, ShopInfoOut } from "./types";

export const getShopInfo = () => apiFetch<ShopInfoOut>("/api/shop-info");
export const getCategories = () => apiFetch<CategoryOut[]>("/api/categories");
export const getProducts = (p: { category_id?: number; q?: string; availability?: Availability; page?: number; limit?: number }) =>
  apiFetch<Page<ProductListItem>>(`/api/products${qs(p)}`);
export const getProduct = (id: number) => apiFetch<ProductOut>(`/api/products/${id}`);

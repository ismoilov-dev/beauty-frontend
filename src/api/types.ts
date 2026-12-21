export type UserRole = "user" | "admin";
export type Availability = "in_stock" | "on_order" | "out_of_stock";
export type OrderStatus =
  | "new" | "awaiting_payment" | "payment_review" | "paid"
  | "purchased" | "shipped" | "arrived" | "delivered" | "cancelled";

export interface Page<T> { items: T[]; total: number; page: number; limit: number }

export interface UserOut {
  id: number; telegram_id: number; first_name: string; last_name: string | null;
  username: string | null; phone: string | null; role: UserRole;
}
export interface AuthOut { access_token: string; token_type: "bearer"; expires_in: number; user: UserOut }

export interface ImageOut { file_id: string; url: string; width: number; height: number }
export interface UploadedImage { file_id: string; file_unique_id: string; width: number; height: number }
export interface UploadOut extends UploadedImage { url: string }

export interface CategoryOut { id: number; name: string }
export interface CategoryAdminOut extends CategoryOut { sort_order: number; is_active: boolean; products_count: number }
export interface CategoryIn { name: string; sort_order?: number; is_active?: boolean }

export interface ProductListItem {
  id: number; category_id: number; name: string; brand: string | null; volume: string | null;
  price: number; old_price: number | null; availability: Availability; main_image: ImageOut | null;
}
export interface ProductOut extends ProductListItem { description: string; category: CategoryOut; images: ImageOut[] }
export interface ProductAdminOut extends ProductOut { is_visible: boolean; sort_order: number; created_at: string; updated_at: string }
export interface ProductIn {
  category_id: number; name: string; brand?: string | null; description?: string; volume?: string | null;
  price: number; old_price?: number | null; availability?: Availability; is_visible?: boolean;
  sort_order?: number; images: UploadedImage[];
}
export type ProductPatch = Partial<ProductIn>;

export interface ShopInfoOut { delivery_fee: number; delivery_days_text: string; ordering_enabled: boolean }
export interface ShopSettings {
  card_number: string; card_holder: string; delivery_fee: number;
  delivery_days_text: string; ordering_enabled: boolean;
}

export interface OrderItemIn { product_id: number; quantity: number }
export interface OrderCreateIn {
  items: OrderItemIn[]; customer_name: string; phone: string;
  region: string; address: string; comment?: string | null;
}
export interface OrderItemOut { product_id: number | null; product_name: string; unit_price: number; quantity: number; subtotal: number }
export interface StatusLogOut { from_status: OrderStatus | null; to_status: OrderStatus; note: string | null; created_at: string }
export interface PaymentInfoOut { card_number: string; card_holder: string; amount: number }
export interface OrderListItem { id: number; status: OrderStatus; status_label: string; total: number; items_count: number; created_at: string }
export interface OrderAdminListItem extends OrderListItem { customer_name: string; phone: string }
export interface OrderOut {
  id: number; status: OrderStatus; status_label: string; items: OrderItemOut[];
  items_total: number; delivery_fee: number; total: number;
  customer_name: string; phone: string; region: string; address: string; comment: string | null;
  has_receipt: boolean; cancel_reason: string | null; payment: PaymentInfoOut | null;
  logs: StatusLogOut[]; created_at: string; updated_at: string;
}
export interface OrderAdminOut extends OrderOut { user: UserOut; admin_note: string | null; allowed_next: OrderStatus[] }
export interface StatusChangeIn { status: OrderStatus; note?: string | null }
export interface StatsOut { today_orders: number; today_total: number; month_orders: number; month_total: number; needs_action: number }

export interface ApiErrorBody { code: string; message: string; fields: Record<string, string> | null }

export interface SuperLoginOut { status: "approved" | "pending" | "rejected"; access_token: string | null; is_owner: boolean }
export interface SuperMeOut { email: string; is_owner: boolean }
export interface SuperRequestOut { id: number; email: string; name: string | null; status: string; created_at: string; decided_at: string | null }
export interface SuperUserOut extends UserOut { created_at: string; orders_count: number }

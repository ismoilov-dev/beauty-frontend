# KAUN BEAUTY — Frontend (Telegram Mini App) texnik spetsifikatsiyasi

Versiya: 2026-12-20 · Backend: `https://kaun-beauty.duckdns.org` (Swagger: `/docs`)

Bu hujjat KAUN BEAUTY Telegram Mini App frontendi uchun to'liq spetsifikatsiya. AI agent faqat shu hujjatga qarab kodni noldan yozadi. Backend tayyor va ishlab turibdi, frontend faqat uning API'sini ishlatadi.

Ilovada ikki qism bor:

1. **Do'kon (user):** mahsulotlarni ko'rish, savatga qo'shish, buyurtma berish, to'lov chekini yuklash, buyurtma holatini kuzatish.
2. **Admin panel (admin):** mahsulot qo'shish (rasm bilan), tahrirlash, buyurtmalarni boshqarish, sozlamalar.

Ikkalasi bitta ilovada. Qaysi biri ko'rinishini backend qaytargan `role` hal qiladi.

---

## 0. Eng muhim qoida: UI SODDA bo'lishi kerak

Ilovadan oddiy odamlar telefonda foydalanadi. Admin ham mahsulotni telefondan, yo'l-yo'lakay yuklaydi. Shuning uchun:

- **Har ekranda bitta asosiy amal.** U pastdagi katta tugma (Telegram MainButton). Boshqa tugmalar ikkinchi darajali va ko'zga tashlanmaydi.
- **Ortiqcha bezak yo'q:** gradient, soya, murakkab animatsiya, karusel kutubxonalari, parallaks, glassmorphism, emoji bo'lmaydi. Faqat tekis rang, oq/qora fon va bitta urg'u rangi (Telegram tugma rangi).
- **Ranglar Telegram temasidan olinadi** (`--tg-theme-*`). Ilova Telegram'ning dark/light rejimiga o'zi moslashadi. O'z rang palitrasi o'ylab topilmaydi.
- **Shrift:** tizim shrifti. Faqat 3 o'lcham: sarlavha 20px, oddiy matn 16px, kichik matn 14px.
- **Katta bosiladigan joylar:** har tugma va ro'yxat qatori kamida 44px balandlikda.
- **Matnlar qisqa va o'zbekcha (lotin):** "Savatga qo'shish", "Buyurtma berish". Texnik so'zlar (ID, status kodi, 422) foydalanuvchiga ko'rsatilmaydi.
- **Har ro'yxatda 3 holat bo'ladi:** yuklanmoqda (skeleton), bo'sh ("Hali buyurtma yo'q"), xato ("Qayta urinish" tugmasi bilan).
- **Formalar qisqa:** faqat kerakli maydonlar, bitta ustun, har maydon tepasida yozuv (label), xato matni maydon ostida qizil rangda.
- **Shubha bo'lsa — soddarog'ini tanla.** Qo'shimcha funksiya, sozlama yoki ekran o'ylab topilmaydi.

Agent shu bo'limni har ekran uchun tekshirish ro'yxati sifatida ishlatadi.

---

## 1. Agent uchun ish qoidalari

- Bu hujjatdagi qarorlar majburiy. Yangi kutubxona, ekran yoki funksiya qo'shilmaydi. Noaniq joyda eng sodda yechim tanlanadi va kodda `// TODO(savol): ...` izohi qoldiriladi.
- TypeScript `strict: true`. `any` ishlatilmaydi (Telegram obyekti uchun ham — 4-bo'limdagi tiplar bor).
- Backend bilan barcha aloqa faqat `src/api/` orqali. Komponent ichida `fetch` yozilmaydi.
- Foydalanuvchiga ko'rinadigan barcha matnlar faqat `src/texts.ts` da.
- Narx, status nomi va boshqa ma'lumot hisoblanmaydi: backend qaytarganini ko'rsatish kerak (`status_label`, `total`, `subtotal`). Frontend faqat savatdagi taxminiy summani o'zi hisoblaydi.
- Pul har doim butun son (so'm). Ko'rsatish formati: `210 000 so'm` (`formatMoney()`).
- Qilinmaydi: SSR/Next.js, UI-kit kutubxonalari (MUI, Ant, Chakra), animatsiya kutubxonalari, karusel kutubxonalari, Redux.
- Bosqich tugadi deyish sharti: `npm run build` xatosiz, `npm run lint` xatosiz, shu bosqichning "Tayyor, agar" shartlari Telegram ichida tekshirilgan.

---

## 2. Texnologiyalar

| Qism | Tanlov | Izoh |
| --- | --- | --- |
| Asos | React 18 + Vite + TypeScript | SPA, SSR yo'q |
| Telegram | Rasmiy `telegram-web-app.js` skripti + o'zimizning kichik wrapper (`src/telegram/`) | Qo'shimcha SDK kerak emas |
| Stil | Tailwind CSS | Ranglar Telegram CSS o'zgaruvchilariga bog'lanadi |
| Server ma'lumoti | TanStack Query v5 | Kesh, loading/xato holatlari |
| Savat va sessiya | Zustand (savat uchun `persist` → `localStorage`) | |
| Routing | React Router v6, `HashRouter` | Bot havolalari `#/orders/123` ko'rinishida |
| Formalar | react-hook-form + zod | |
| Rasm siqish | `browser-image-compression` | Yuklashdan oldin |
| Ikonkalar | `lucide-react` | Faqat kerakli bir nechtasi |
| Hosting | Vercel (yoki istalgan statik hosting, HTTPS shart) | |

`index.html` `<head>` ichida, boshqa skriptlardan oldin:

```html
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
```

`.env`:

```
VITE_API_URL=https://kaun-beauty.duckdns.org
```

Backend'da `CORS_ORIGINS` frontend domenini o'z ichiga olishi shart (masalan `https://kaun-beauty.vercel.app`), aks holda brauzer so'rovlarni bloklaydi.

---

## 3. Loyiha strukturasi

```
kaun-beauty-webapp/
├── index.html
├── .env.example
├── tailwind.config.ts
├── vite.config.ts
└── src/
    ├── main.tsx                 # Telegram init, route tozalash, QueryClient, HashRouter
    ├── App.tsx                  # AuthGate + routes
    ├── texts.ts                 # barcha o'zbekcha matnlar
    ├── constants.ts             # REGIONS, STATUS_GROUPS, ADMIN_ACTION_LABELS, limitlar
    ├── api/
    │   ├── client.ts            # apiFetch(): token, xato formati, 401 da qayta login
    │   ├── types.ts             # backend sxemalari (5-bo'lim)
    │   ├── auth.ts              # login(), getMe(), updateMe()
    │   ├── catalog.ts           # getShopInfo(), getCategories(), getProducts(), getProduct()
    │   ├── orders.ts            # createOrder(), getMyOrders(), getMyOrder(), uploadReceipt(), cancelOrder()
    │   └── admin.ts             # admin endpointlari
    ├── hooks/                   # useProducts, useOrder, useAdminOrders ... (TanStack Query)
    ├── store/
    │   ├── session.ts           # token, user (persist QILINMAYDI)
    │   └── cart.ts              # savat (persist: "kaun-cart")
    ├── telegram/
    │   ├── webapp.ts            # tg obyekti, tiplar, ready/expand, haptic, showConfirm
    │   ├── MainButton.tsx       # <PrimaryAction> komponenti
    │   └── BackButton.tsx       # useBackButton() hook
    ├── lib/
    │   ├── format.ts            # formatMoney(), formatDate(), normalizePhone()
    │   └── image.ts             # compressForUpload()
    ├── components/              # ProductCard, Price, StatusBadge, QuantityStepper, ImageBox,
    │                            # Skeleton, EmptyState, ErrorState, BottomNav, Toast, Field
    └── pages/
        ├── shop/                # CatalogPage, ProductPage, CartPage, CheckoutPage, OrdersPage, OrderPage
        ├── admin/               # AdminHomePage, AdminProductsPage, ProductFormPage,
        │                        # AdminOrdersPage, AdminOrderPage, AdminSettingsPage
        └── system/              # OpenInTelegramPage, BlockedPage
```

---

## 4. Telegram bilan ishlash

### 4.1 Ishga tushish (`main.tsx`)

1. `const tg = window.Telegram?.WebApp`.
2. `tg` yo'q yoki `tg.initData` bo'sh bo'lsa → faqat `OpenInTelegramPage` ko'rsatiladi: "Bu ilova Telegram ichida ishlaydi. @bot_username orqali oching." Boshqa hech narsa render qilinmaydi.
3. `tg.ready()`, `tg.expand()`.
4. **Route'ni tozalash.** Telegram ishga tushirish parametrlarini URL hash'iga qo'shib yuboradi (`#tgWebAppData=...` yoki `#/orders/5?tgWebAppData=...`). React Router'ga berishdan oldin hash'dan faqat yo'lni ajratib olish kerak:

```ts
// main.tsx — HashRouter render qilinishidan OLDIN
const raw = window.location.hash.slice(1);            // "/orders/5?tgWebAppData=..." yoki "tgWebAppData=..."
const path = raw.startsWith("/") ? raw.split(/[?&]/)[0] : "/";
window.history.replaceState(null, "", `${window.location.pathname}#${path}`);
```

`initData` URL'dan emas, faqat `tg.initData` dan olinadi (skript uni o'zi saqlab qo'yadi).

### 4.2 Tiplar (`telegram/webapp.ts`)

Faqat ishlatiladigan qismlar tiplanadi:

```ts
export interface TgButton {
  setText(text: string): void;
  show(): void; hide(): void;
  enable(): void; disable(): void;
  showProgress(leaveActive?: boolean): void; hideProgress(): void;
  onClick(cb: () => void): void; offClick(cb: () => void): void;
  isVisible: boolean;
}
export interface TgWebApp {
  initData: string;
  initDataUnsafe: { user?: { id: number; first_name: string; last_name?: string; username?: string } };
  version: string;
  colorScheme: "light" | "dark";
  ready(): void; expand(): void; close(): void;
  isVersionAtLeast(v: string): boolean;
  MainButton: TgButton;
  BackButton: { show(): void; hide(): void; onClick(cb: () => void): void; offClick(cb: () => void): void };
  HapticFeedback: {
    impactOccurred(style: "light" | "medium" | "heavy"): void;
    notificationOccurred(type: "success" | "error" | "warning"): void;
  };
  showConfirm(message: string, cb: (ok: boolean) => void): void;
  showAlert(message: string, cb?: () => void): void;
  requestContact(cb?: (shared: boolean) => void): void;
  requestWriteAccess(cb?: (granted: boolean) => void): void;
  onEvent(event: "contactRequested", cb: (e: { status: "sent" | "cancelled"; responseUnsafe?: { contact?: { phone_number: string } } }) => void): void;
  offEvent(event: string, cb: (...a: unknown[]) => void): void;
  openTelegramLink(url: string): void;
}
declare global { interface Window { Telegram?: { WebApp: TgWebApp } } }
```

Har chaqiruv `try/catch` ichida va `isVersionAtLeast()` bilan tekshiriladi. Eski Telegram versiyasida funksiya bo'lmasa, ilova buzilmaydi, shunchaki o'sha qulaylik bo'lmaydi.

Yordamchi funksiyalar: `haptic.light()`, `haptic.success()`, `haptic.error()`, `confirm(text): Promise<boolean>` (`showConfirm` ni Promise'ga o'raydi; eski versiyada `window.confirm`).

### 4.3 Asosiy tugma — `<PrimaryAction>`

Har ekranning bitta asosiy amali shu komponent orqali chiqadi:

```tsx
<PrimaryAction text="Buyurtma berish" onClick={submit} loading={isPending} disabled={!isValid} />
```

- Telegram `MainButton` mavjud bo'lsa (`isVersionAtLeast("6.0")`) — o'shani boshqaradi: `setText`, `show`, `onClick`, `loading` da `showProgress`, unmount bo'lganda `hide` va `offClick`.
- Mavjud bo'lmasa — sahifa pastida yopishqoq (sticky) to'liq kenglikdagi tugma chizadi.
- Bir vaqtda faqat bitta `<PrimaryAction>` render qilinadi.

### 4.4 Orqaga tugmasi — `useBackButton()`

- Ichki sahifalarda (mahsulot, checkout, buyurtma ichi, admin formalar) Telegram `BackButton` ko'rsatiladi va `navigate(-1)` qiladi. Tarix bo'sh bo'lsa (sahifa bot havolasidan to'g'ridan-to'g'ri ochilgan) — `navigate("/")` (admin sahifalarida `"/admin"`).
- Asosiy sahifalarda (pastki menyudagi 4 ta) `BackButton` yashiriladi.
- Ilova ichida alohida "← Orqaga" tugmasi chizilmaydi.

### 4.5 Tema

`tailwind.config.ts` da ranglar Telegram o'zgaruvchilariga bog'lanadi:

```ts
colors: {
  bg: "var(--tg-theme-bg-color, #ffffff)",
  "bg-2": "var(--tg-theme-secondary-bg-color, #f2f2f7)",
  text: "var(--tg-theme-text-color, #000000)",
  hint: "var(--tg-theme-hint-color, #8e8e93)",
  link: "var(--tg-theme-link-color, #2481cc)",
  accent: "var(--tg-theme-button-color, #2481cc)",
  "accent-text": "var(--tg-theme-button-text-color, #ffffff)",
  danger: "var(--tg-theme-destructive-text-color, #e53935)",
}
```

Boshqa rang ishlatilmaydi. Faqat status nishonlari uchun 5 ta yumshoq fon rangi ruxsat etiladi (11-bo'lim).

---

## 5. API tiplari (`src/api/types.ts`)

Backend'dagi sxemalar bilan bir xil. Agent ularni o'zgartirmaydi.

```ts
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
  sort_order?: number; images: UploadedImage[];        // 1–5, tartib = rasm tartibi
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
```

---

## 6. API klienti (`src/api/client.ts`)

```ts
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string,
              public fields: Record<string, string> | null = null) { super(message); }
}

export async function apiFetch<T>(path: string, opts: { method?: string; body?: unknown; form?: FormData; auth?: boolean } = {}): Promise<T>
```

Qoidalar:

1. URL = `import.meta.env.VITE_API_URL + path`.
2. `auth !== false` bo'lsa `Authorization: Bearer <token>` qo'shiladi (token `session` store'dan).
3. `body` → `JSON.stringify`, `Content-Type: application/json`. `form` → `FormData`, Content-Type qo'yilmaydi.
4. `204` → `undefined` qaytaradi.
5. Xato javobni o'qish (ikki formatni ham qo'llab-quvvatlash kerak):
   - `{"detail": {"code", "message", "fields"}}` → `ApiError(status, code, message, fields)`.
   - `{"detail": [ {loc, msg} ... ]}` (FastAPI standart 422) → `ApiError(422, "validation_error", texts.errors.validation, fields)`, bunda `fields[loc.slice(1).join(".")] = msg`.
   - JSON bo'lmasa yoki tarmoq xatosi → `ApiError(0, "network", texts.errors.network)`.
6. **401** bo'lsa: bir marta qayta login qiladi (`POST /api/auth/telegram` + `tg.initData`), so'rovni takrorlaydi. Yana 401 bo'lsa `OpenInTelegramPage` ga o'tkazadi.
7. **403 `user_blocked`** → `BlockedPage` ("Akkauntingiz bloklangan").

Xato ko'rsatish: `ApiError.message` backend'dan o'zbekcha keladi, uni to'g'ridan-to'g'ri toast'da ko'rsatish mumkin. `fields` bo'lsa formadagi tegishli maydon ostida ko'rsatiladi.

### Endpointlar ro'yxati

| Funksiya | So'rov | Javob |
| --- | --- | --- |
| `login(initData)` | `POST /api/auth/telegram` `{init_data}` (auth: false) | `AuthOut` |
| `getMe()` | `GET /api/me` | `UserOut` |
| `updateMe(data)` | `PATCH /api/me` `{first_name?, last_name?, phone?}` | `UserOut` |
| `getShopInfo()` | `GET /api/shop-info` | `ShopInfoOut` |
| `getCategories()` | `GET /api/categories` | `CategoryOut[]` |
| `getProducts(p)` | `GET /api/products?category_id=&q=&availability=&page=&limit=` | `Page<ProductListItem>` |
| `getProduct(id)` | `GET /api/products/{id}` | `ProductOut` |
| `createOrder(data)` | `POST /api/orders` | `OrderOut` (201) |
| `getMyOrders(page)` | `GET /api/orders?page=&limit=20` | `Page<OrderListItem>` |
| `getMyOrder(id)` | `GET /api/orders/{id}` | `OrderOut` |
| `uploadReceipt(id, file)` | `POST /api/orders/{id}/receipt` (form, maydon `file`) | `OrderOut` |
| `cancelOrder(id, reason?)` | `POST /api/orders/{id}/cancel` `{reason}` | `OrderOut` |
| `admin.uploadImage(file)` | `POST /api/admin/uploads` (form, maydon `file`) | `UploadOut` (201) |
| `admin.getCategories()` | `GET /api/admin/categories` | `CategoryAdminOut[]` |
| `admin.createCategory(d)` | `POST /api/admin/categories` | `CategoryAdminOut` |
| `admin.updateCategory(id, d)` | `PUT /api/admin/categories/{id}` | `CategoryAdminOut` |
| `admin.deleteCategory(id)` | `DELETE /api/admin/categories/{id}` | 204 |
| `admin.getProducts(p)` | `GET /api/admin/products?category_id=&q=&is_visible=&availability=&page=&limit=` | `Page<ProductAdminOut>` |
| `admin.getProduct(id)` | `GET /api/admin/products/{id}` | `ProductAdminOut` |
| `admin.createProduct(d)` | `POST /api/admin/products` | `ProductAdminOut` |
| `admin.updateProduct(id, d)` | `PATCH /api/admin/products/{id}` | `ProductAdminOut` |
| `admin.deleteProduct(id)` | `DELETE /api/admin/products/{id}` | `{deleted: boolean, hidden: boolean}` |
| `admin.getOrders(p)` | `GET /api/admin/orders?status=a&status=b&q=&page=&limit=` | `Page<OrderAdminListItem>` |
| `admin.getOrder(id)` | `GET /api/admin/orders/{id}` | `OrderAdminOut` |
| `admin.changeStatus(id, d)` | `PATCH /api/admin/orders/{id}/status` `{status, note?}` | `OrderAdminOut` |
| `admin.setNote(id, note)` | `PATCH /api/admin/orders/{id}/note` `{admin_note}` | `OrderAdminOut` |
| `admin.getReceiptBlobUrl(id)` | `GET /api/admin/orders/{id}/receipt` (blob) | `string` (`URL.createObjectURL`) |
| `admin.getStats()` | `GET /api/admin/stats` | `StatsOut` |
| `admin.getSettings()` | `GET /api/admin/settings` | `ShopSettings` |
| `admin.saveSettings(d)` | `PUT /api/admin/settings` | `ShopSettings` |

Muhim: chek rasmi `Authorization` header talab qiladi, shuning uchun `<img src>` ga to'g'ridan-to'g'ri URL berib bo'lmaydi. U `fetch` bilan blob qilib olinadi va `URL.createObjectURL()` bilan ko'rsatiladi. Mahsulot rasmlari esa ochiq: `<img src={image.url}>`.

---

## 7. Sessiya va kirish

`AuthGate` komponenti barcha sahifalarni o'rab turadi:

1. Ochilganda `login(tg.initData)` chaqiriladi. Shu vaqtda markazda kichik spinner (logotip/matn yo'q, faqat spinner).
2. Javobdagi `access_token` va `user` `session` store'ga yoziladi. Token **faqat xotirada** saqlanadi, `localStorage` ga yozilmaydi.
3. Xato bo'lsa: `ErrorState` — "Kirishda xato. Ilovani yopib, qaytadan oching." + "Qayta urinish" tugmasi.
4. `user.role === "admin"` bo'lsa pastki menyuda "Admin" bo'limi chiqadi va `/admin/*` sahifalar ochiladi. Aks holda `/admin/*` → `/` ga yo'naltiriladi.

---

## 8. Sahifalar va yo'nalishlar

| Yo'l | Sahifa | Kim | Pastki menyu | Asosiy tugma |
| --- | --- | --- | --- | --- |
| `/` | Katalog | hamma | ha | — |
| `/product/:id` | Mahsulot | hamma | yo'q | "Savatga qo'shish · {narx}" / "Savatga o'tish" |
| `/cart` | Savat | hamma | ha | "Rasmiylashtirish · {jami}" |
| `/checkout` | Rasmiylashtirish | hamma | yo'q | "Buyurtma berish" |
| `/orders` | Buyurtmalarim | hamma | ha | — |
| `/orders/:id` | Buyurtma | hamma | yo'q | `awaiting_payment` da "Chekni yuklash" |
| `/admin` | Admin bosh sahifa | admin | ha | "+ Mahsulot qo'shish" |
| `/admin/products` | Mahsulotlar | admin | yo'q | "+ Mahsulot qo'shish" |
| `/admin/products/new` | Yangi mahsulot | admin | yo'q | "Saqlash" |
| `/admin/products/:id` | Mahsulotni tahrirlash | admin | yo'q | "Saqlash" |
| `/admin/orders` | Buyurtmalar | admin | yo'q | — |
| `/admin/orders/:id` | Buyurtma (admin) | admin | yo'q | keyingi holat tugmasi |
| `/admin/settings` | Sozlamalar va kategoriyalar | admin | yo'q | "Saqlash" |

**Bot havolalari bilan moslik (o'zgartirilmaydi):** bot mijozga `WEBAPP_URL#/orders/<id>`, adminga `WEBAPP_URL#/admin/orders/<id>` tugmalarini yuboradi. Bu yo'llar aynan shunday ishlashi shart.

**Pastki menyu (`BottomNav`):** 3 ta (admin uchun 4 ta) ikonka + qisqa yozuv: Katalog · Savat (sondagi nishon bilan) · Buyurtmalar · Admin. Faqat jadvalda "ha" deb belgilangan sahifalarda ko'rinadi.

---

## 9. Do'kon (user) ekranlari

### 9.1 Katalog — `/`

Tuzilishi (yuqoridan pastga):

1. **Qidiruv maydoni** — "Qidirish..." placeholder bilan. 300 ms debounce, 2 belgidan boshlab `q` yuboriladi.
2. **Kategoriya chiplari** — gorizontal scroll, birinchisi "Hammasi". Tanlangani `accent` fonda.
3. **Mahsulotlar to'ri** — 2 ustun, kartalar orasida 12px.
4. Ro'yxat oxiriga yetganda keyingi sahifa yuklanadi (`limit=20`, TanStack `useInfiniteQuery`). Alohida "Yana yuklash" tugmasi kerak emas.

**`ProductCard`:**

- Kvadrat rasm (`aspect-square`, `object-cover`, `rounded-xl`, `loading="lazy"`, rasm yuklanguncha `bg-2` fon). Rasm yo'q bo'lsa `bg-2` fon + kichik ikonka.
- Brend (kichik, `hint` rangda) — bo'lsa.
- Nom + hajm, eng ko'pi 2 qator, ortig'i `…`.
- Narx (qalin). `old_price` bo'lsa yonida chizilgan eski narx (`hint` rangda).
- `on_order` → kichik nishon "Buyurtma asosida". `out_of_stock` → rasm xira (opacity 50%) va nishon "Tugagan".
- Butun karta bosiladi → `/product/:id`. Kartada "+" tugmasi yo'q (sodda qolsin).

Holatlar: yuklanmoqda — 6 ta skeleton karta; bo'sh — "Hech narsa topilmadi"; xato — `ErrorState`.

Agar `shop-info.ordering_enabled === false` bo'lsa, katalog tepasida sariq-kulrang ingichka banner: "Hozircha buyurtma qabul qilinmayapti". Katalog baribir ko'rinadi.

### 9.2 Mahsulot — `/product/:id`

1. **Rasmlar** — to'liq kenglik, kvadrat, gorizontal scroll-snap (CSS `snap-x snap-mandatory`, kutubxonasiz). Rasm 1 tadan ko'p bo'lsa pastda kichik nuqtalar.
2. Brend (kichik) → Nom (20px, qalin) → Hajm (`hint`).
3. Narx (20px qalin) + eski narx (chizilgan).
4. Mavjudlik qatori: "Mavjud" / "Buyurtma asosida keltiriladi" / "Tugagan".
5. **Son tanlash** `QuantityStepper`: `−  1  +`, 1 dan 20 gacha.
6. Tavsif — oddiy matn, qator tashlashlar saqlanadi (`whitespace-pre-line`).
7. Yetkazish haqida bitta kulrang qator: "Yetkazish muddati: {delivery_days_text}".

Asosiy tugma:

- Savatda yo'q bo'lsa: "Savatga qo'shish · {narx × son}" → savatga qo'shadi, `haptic.success()`, kichik toast "Savatga qo'shildi", tugma matni "Savatga o'tish" ga almashadi.
- Savatda bor bo'lsa: "Savatga o'tish" → `/cart`. Son tanlagich savatdagi sonni o'zgartiradi.
- `out_of_stock` bo'lsa: tugma o'chirilgan, matni "Tugagan".

### 9.3 Savat — `/cart`

Savat `store/cart.ts` da, `localStorage` kaliti `kaun-cart`:

```ts
interface CartLine { product_id: number; name: string; volume: string | null; price: number; image_url: string | null; quantity: number }
// amallar: add(product, qty), setQty(id, qty), remove(id), clear(), count(), estimatedTotal()
// cheklovlar: qty 1–20, eng ko'pi 30 qator
```

Ekranda:

- Har qator: kichik rasm (56px) · nom + hajm · narx · `QuantityStepper` · o'chirish ikonkasi (axlat qutisi). Son 1 da "−" bosilsa `confirm("Mahsulot savatdan o'chirilsinmi?")`.
- Pastda xulosa bloki: "Mahsulotlar: X so'm", "Yetkazish: Y so'm" (`shop-info` dan), "Jami: Z so'm" (qalin).
- Ostida kichik kulrang izoh: "Yakuniy summa buyurtma tasdiqlanganda aniqlanadi."
- Bo'sh savat: `EmptyState` "Savat bo'sh" + "Katalogga o'tish" havolasi. Asosiy tugma yashirin.
- Asosiy tugma: "Rasmiylashtirish · {jami}" → `/checkout`. `ordering_enabled === false` bo'lsa o'chirilgan.

### 9.4 Rasmiylashtirish — `/checkout`

Bitta ustunli qisqa forma (react-hook-form + zod):

| Maydon | Turi | Boshlang'ich qiymat | Validatsiya |
| --- | --- | --- | --- |
| Ism familiya | matn | `user.first_name + " " + user.last_name` | 2–128 belgi |
| Telefon | tel, `+998` prefiksi ko'rinib turadi | `user.phone` | `^\+998\d{9}$` |
| Viloyat | `<select>` | bo'sh ("Tanlang") | `REGIONS` dan biri |
| Manzil | matn (2 qator) | bo'sh | 5–255 belgi, placeholder "Tuman, ko'cha, uy" |
| Izoh | matn, ixtiyoriy | bo'sh | ≤ 500 |

**Telefon:** maydon yonida kichik tugma "Telegram raqamini ulashish" (`requestContact` mavjud bo'lsa). `contactRequested` event'idan `phone_number` olinadi va `normalizePhone()` bilan `+998XXXXXXXXX` ko'rinishiga keltiriladi (`998901234567` → `+998901234567`). Ishlamasa, qo'lda kiritish doim mumkin.

`REGIONS` (`constants.ts`, aynan shu matnlar, backend shularni qabul qiladi):

```ts
export const REGIONS = [
  "Toshkent shahri", "Toshkent viloyati", "Andijon", "Buxoro", "Farg'ona",
  "Jizzax", "Xorazm", "Namangan", "Navoiy", "Qashqadaryo",
  "Qoraqalpog'iston Respublikasi", "Samarqand", "Sirdaryo", "Surxondaryo",
] as const;
```

Forma ostida buyurtma xulosasi (mahsulotlar soni va taxminiy jami).

**"Buyurtma berish" bosilganda:**

1. Forma validatsiyasi. Xato bo'lsa birinchi xato maydonga scroll, `haptic.error()`.
2. Birinchi buyurtma bo'lsa `tg.requestWriteAccess()` (bot mijozga xabar yozishi uchun). Rad etilsa ham davom etiladi.
3. `createOrder({items: cart.map(l => ({product_id, quantity})), ...forma})`. Tugmada progress.
4. Muvaffaqiyat: `cart.clear()`, `haptic.success()`, `navigate("/orders/" + id, {replace: true})`, sahifa tepasida yashil banner "Buyurtma qabul qilindi! Admin tasdiqlagach to'lov ma'lumotlari shu yerda va botda chiqadi." `user.phone` bo'sh bo'lsa `updateMe({phone})` ham chaqiriladi.
5. Xato: `product_unavailable` / `product_not_found` → toast backend matni bilan, savatga qaytish tugmasi; `ordering_disabled` → toast; `validation_error` → `fields` maydonlarga; boshqa → toast.

### 9.5 Buyurtmalarim — `/orders`

Ro'yxat, yangisi tepada. Har qator: "Buyurtma #1043" · sana (`19.12.2026`) · `StatusBadge` · jami summa · "{n} ta mahsulot". Bosilsa `/orders/:id`.

Bo'sh: "Hali buyurtma yo'q" + "Katalogga o'tish".

### 9.6 Buyurtma — `/orders/:id`

Yuqoridan pastga:

1. "Buyurtma #1043" + `StatusBadge` (katta).
2. **Holatga qarab bitta asosiy blok** (eng muhim qism, kartochka ko'rinishida):

| `status` | Blok matni | Amal |
| --- | --- | --- |
| `new` | "Admin mahsulotlar mavjudligini tekshirmoqda. To'lov ma'lumotlari tez orada keladi." | "Bekor qilish" (kichik, `danger` matnli havola) |
| `awaiting_payment` | "{amount} ni kartaga o'tkazing:" + katta shriftda karta raqami + "Nusxalash" tugmasi + karta egasi. Ostida: "To'lovdan so'ng chek rasmini yuklang." | Asosiy tugma "Chekni yuklash"; "Bekor qilish" havolasi |
| `payment_review` | "Chekingiz tekshirilmoqda." | — |
| `paid` | "To'lov tasdiqlandi. Mahsulotlar Koreyada xarid qilinadi." | — |
| `purchased` | "Mahsulotlar sotib olindi, jo'natishga tayyorlanmoqda." | — |
| `shipped` | "Jo'natildi. Taxminiy muddat: {delivery_days_text}." | — |
| `arrived` | "O'zbekistonga yetib keldi. Tez orada siz bilan bog'lanamiz." | — |
| `delivered` | "Buyurtma topshirildi. Rahmat!" | — |
| `cancelled` | "Buyurtma bekor qilindi." + `cancel_reason` bo'lsa "Sabab: ..." | — |

Agar `awaiting_payment` va `logs` ning oxirgisi `payment_review → awaiting_payment` bo'lsa, blok tepasida qizil-och qator: "Chek tasdiqlanmadi. Summani tekshirib, qayta yuklang."

3. **Mahsulotlar** — har qator: nom, "{son} × {narx}", subtotal. Ostida: mahsulotlar, yetkazish, jami.
4. **Yetkazish ma'lumoti** — ism, telefon, viloyat, manzil, izoh.
5. **Holatlar tarixi** — oddiy vertikal ro'yxat: `STATUS_LABELS` matni + sana-vaqt. Eng yangisi tepada.

**Chek yuklash:** asosiy tugma yashirin `<input type="file" accept="image/*">` ni ochadi → `compressForUpload(file, {maxSize: 2000, type: "image/jpeg"})` → `uploadReceipt()`. Yuklanayotganda tugmada progress. Muvaffaqiyat: `haptic.success()`, toast "Chek yuborildi", ma'lumot yangilanadi.

**Bekor qilish:** `confirm("Buyurtma bekor qilinsinmi?")` → `cancelOrder(id)`.

**Karta raqamini nusxalash:** `navigator.clipboard.writeText(card_number.replace(/\s/g, ""))` + toast "Nusxalandi".

Ma'lumot 30 soniyada bir yangilanadi (`refetchInterval: 30000`), lekin faqat holat `delivered`/`cancelled` bo'lmasa.

---

## 10. Admin ekranlari

Admin panel ham sodda: admin telefonda bir qo'li bilan mahsulot qo'sha olishi kerak.

### 10.1 Admin bosh sahifa — `/admin`

1. **3 ta kichik statistika kartasi** (bir qatorda, `bg-2` fonda): "Bugun: {today_orders} ta · {today_total}", "Shu oy: {month_orders} ta · {month_total}", "Javob kutmoqda: {needs_action}".
2. `needs_action > 0` bo'lsa ostida `accent` rangli qator: "{n} ta buyurtma sizni kutmoqda →" → `/admin/orders` (filtr "Kutmoqda").
3. **3 ta katta ro'yxat qatori** (ikonka + matn + `›`): "Mahsulotlar" → `/admin/products`, "Buyurtmalar" → `/admin/orders`, "Sozlamalar" → `/admin/settings`.
4. Asosiy tugma: "+ Mahsulot qo'shish" → `/admin/products/new`.

### 10.2 Mahsulotlar — `/admin/products`

- Tepada qidiruv maydoni.
- Ro'yxat (to'r emas): har qator — kichik rasm (56px) · nom + hajm · narx · o'ngda "Ko'rinadi" kaliti (switch).
- Kalit bosilganda darhol `updateProduct(id, {is_visible})` (optimistic), xato bo'lsa qaytariladi + toast.
- Yashirin mahsulot qatori xira.
- Qator bosilsa `/admin/products/:id`.
- Pastga scroll qilinganda keyingi sahifa yuklanadi.
- Asosiy tugma: "+ Mahsulot qo'shish".

### 10.3 Mahsulot formasi — `/admin/products/new` va `/admin/products/:id`

Bitta uzun sahifa, yuqoridan pastga:

**1. Rasmlar (eng tepada, eng muhim):**

- Kvadrat kataklar qatori (har biri 88px). Birinchi katak — "+ Rasm" (kamera ikonkasi). Bosilsa `<input type="file" accept="image/*" multiple>` ochiladi (telefonda galereya yoki kamera tanlanadi).
- Tanlangan har rasm: `compressForUpload(file, {maxSize: 1080, type: "image/webp"})` → `admin.uploadImage()`. Rasmlar ketma-ket (bittadan) yuklanadi. Yuklanayotgan katakda progress aylanasi, xato bo'lsa katakda qizil "!" va bosilsa qayta urinadi.
- Yuklangan rasm katagida: o'ng yuqorida "×" (olib tashlash), birinchi rasm ostida kichik "Asosiy" yozuvi. Boshqa rasm bosilsa "Asosiy qilish" (ro'yxat boshiga o'tadi). Sudrab tartiblash (drag) **yo'q**.
- Eng ko'pi 5 ta rasm. 5 ta bo'lganda "+ Rasm" katagi yashiriladi.
- Kamida 1 ta rasm bo'lmasa saqlab bo'lmaydi.

**2. Maydonlar:**

| Maydon | Element | Validatsiya / izoh |
| --- | --- | --- |
| Nomi | matn | majburiy, 1–200 |
| Brend | matn | ixtiyoriy, ≤100, placeholder "COSRX" |
| Kategoriya | `<select>` (`admin.getCategories()`) | majburiy. Kategoriya yo'q bo'lsa: "Avval Sozlamalarda kategoriya qo'shing" havolasi |
| Hajmi | matn | ixtiyoriy, ≤32, placeholder "50 ml" |
| Narx (so'm) | `inputmode="numeric"`, ming ajratgich bilan ko'rsatiladi (`210 000`) | majburiy, > 0 |
| Eski narx (so'm) | xuddi shunday | ixtiyoriy; to'ldirilsa narxdan katta bo'lishi shart: "Eski narx yangi narxdan katta bo'lishi kerak" |
| Holati | 3 tugmali segment: "Mavjud" · "Buyurtma asosida" · "Tugagan" | standart "Mavjud" |
| Tavsif | textarea, 5 qator | ixtiyoriy, ≤3000 |
| Katalogda ko'rinsin | switch | standart yoqilgan |

`sort_order` formada ko'rsatilmaydi (standart 0).

**3. Saqlash (asosiy tugma "Saqlash"):**

- Yangi: `admin.createProduct({...maydonlar, images})`. Tahrirlash: `admin.updateProduct(id, faqat_o'zgargan_maydonlar)`. Rasmlar o'zgargan bo'lsa to'liq `images` ro'yxati yuboriladi. Eski narx o'chirilsa `old_price: null`.
- Rasm hali yuklanayotgan bo'lsa tugma o'chirilgan, matni "Rasmlar yuklanmoqda...".
- Muvaffaqiyat: `haptic.success()`, toast "Saqlandi", `navigate("/admin/products", {replace: true})`.
- Xato: `fields` → maydon ostida, boshqasi → toast.

**4. Qoralama:** yangi mahsulot formasi har o'zgarishda `localStorage` kaliti `kaun-product-draft` ga yoziladi (yuklangan rasmlar bilan). Sahifa qayta ochilganda qoralama tiklanadi va tepada "Saqlanmagan qoralama tiklandi · Tozalash" qatori chiqadi. Muvaffaqiyatli saqlangandan keyin qoralama o'chiriladi.

**5. O'chirish** (faqat tahrirlashda, forma eng pastida, `danger` matnli tugma "Mahsulotni o'chirish"): `confirm()` → `admin.deleteProduct(id)`. Javob `hidden: true` bo'lsa toast: "Mahsulot buyurtmalarda bor, shuning uchun yashirildi". `deleted: true` bo'lsa "O'chirildi". Keyin ro'yxatga qaytadi.

### 10.4 Buyurtmalar — `/admin/orders`

- Tepada qidiruv: "Buyurtma raqami yoki telefon" (`q`).
- Filtr chiplari (bittasi tanlanadi), `constants.ts` dagi `STATUS_GROUPS`:

```ts
export const STATUS_GROUPS = [
  { key: "waiting", label: "Kutmoqda",   statuses: ["new", "payment_review"] },
  { key: "payment", label: "To'lov",     statuses: ["awaiting_payment"] },
  { key: "active",  label: "Jarayonda",  statuses: ["paid", "purchased", "shipped", "arrived"] },
  { key: "done",    label: "Yakunlangan", statuses: ["delivered", "cancelled"] },
  { key: "all",     label: "Hammasi",    statuses: [] },
] as const;
```

Standart tanlangan: "Kutmoqda". `statuses` bo'sh bo'lsa `status` parametri yuborilmaydi.

- Har qator: "#1043" · `customer_name` · `StatusBadge` · jami · vaqt. Bosilsa `/admin/orders/:id`.

### 10.5 Buyurtma (admin) — `/admin/orders/:id`

1. "Buyurtma #1043" + `StatusBadge`.
2. **Mijoz bloki:** ism, telefon (bosilsa `tel:` havola), username bo'lsa "@username" (bosilsa `tg.openTelegramLink("https://t.me/username")`), viloyat va manzil, izoh.
3. **Mahsulotlar** va summalar (mijoz sahifasidagi kabi).
4. **To'lov cheki:** `has_receipt` bo'lsa rasm (blob orqali), bosilsa to'liq ekranda ochiladi.
5. **Amallar** — `allowed_next` asosida tugmalar. Matnlar `ADMIN_ACTION_LABELS` dan (botdagi bilan bir xil):

```ts
// joriy status -> maqsad status -> tugma matni
export function adminActionLabel(from: OrderStatus, to: OrderStatus): string {
  if (to === "awaiting_payment") return from === "payment_review" ? "Chek noto'g'ri" : "Tasdiqlash";
  return ({
    paid: "To'lov keldi", purchased: "Sotib olindi", shipped: "Jo'natildi",
    arrived: "O'zbekistonga keldi", delivered: "Topshirildi", cancelled: "Bekor qilish",
  } as Record<string, string>)[to] ?? to;
}
```

   - `allowed_next` dagi `cancelled` dan boshqa **birinchi** holat — asosiy tugma (`<PrimaryAction>`).
   - Qolgan holatlar (masalan "Chek noto'g'ri") — sahifadagi oddiy chegara tugmalar.
   - "Bekor qilish" — eng pastda `danger` matnli tugma. Bosilganda kichik pastki oyna (bottom sheet): "Sabab (ixtiyoriy)" matn maydoni + "Bekor qilish" tugmasi → `changeStatus(id, {status: "cancelled", note})`.
   - Har o'tishdan oldin `confirm("Holatni «{label}» ga o'zgartirasizmi?")`. Muvaffaqiyatda `haptic.success()` va ma'lumot yangilanadi. `settings_incomplete` xatosida toast + "Sozlamalarga o'tish" tugmasi.
   - `allowed_next` bo'sh bo'lsa amallar bloki ko'rsatilmaydi.
6. **Eslatma (faqat admin ko'radi):** textarea + "Saqlash" chegara tugmasi → `setNote()`.
7. **Holatlar tarixi** — mijoz sahifasidagi kabi.

### 10.6 Sozlamalar — `/admin/settings`

Ikki bo'lim, bitta sahifada:

**To'lov va yetkazish** (forma, asosiy tugma "Saqlash"):

| Maydon | Validatsiya |
| --- | --- |
| Karta raqami | 16 raqam, kiritilganda avtomatik `8600 1234 5678 9012` formatiga keltiriladi |
| Karta egasi | ≤ 64 |
| Yetkazish narxi (so'm) | 0 – 10 000 000, ming ajratgich bilan |
| Yetkazish muddati matni | ≤ 64, masalan "10–20 kun" |
| Buyurtma qabul qilinsin | switch |

Karta raqami yoki egasi bo'sh bo'lsa, forma tepasida ogohlantirish: "Karta kiritilmaguncha buyurtmalarni tasdiqlab bo'lmaydi."

**Kategoriyalar** (forma ostida alohida blok):

- Ro'yxat: nom · "{products_count} ta mahsulot" · faol emas bo'lsa "yashirin" nishoni.
- Qator bosilsa pastki oyna: nom maydoni, "Faol" switch, "Saqlash", "O'chirish" (`danger`). O'chirishda `category_not_empty` xatosi bo'lsa toast backend matni bilan.
- Ro'yxat ostida: matn maydoni + "Qo'shish" tugmasi (bitta qatorda).

---

## 11. Umumiy komponentlar

| Komponent | Vazifa |
| --- | --- |
| `Price` | `formatMoney(price)` qalin + `old_price` bo'lsa chizilgan `hint` rangda |
| `StatusBadge` | `status_label` matni, rangli yumaloq fon (pastdagi jadval) |
| `QuantityStepper` | `−` son `+`, 36px tugmalar, chegaralar 1–20 |
| `ImageBox` | kvadrat rasm, lazy, yuklanguncha `bg-2`, xato/bo'sh bo'lsa ikonka |
| `Skeleton` | kulrang pulsatsiyalanuvchi bloklar |
| `EmptyState` | markazda kulrang matn + ixtiyoriy havola |
| `ErrorState` | xato matni + "Qayta urinish" |
| `Toast` | ekran tepasida 2.5 soniya turadigan bitta qatorli xabar, bir vaqtda bittadan |
| `Field` | label + input + xato matni |
| `BottomSheet` | pastdan chiqadigan oddiy oyna (fon xiralashadi), animatsiya faqat 150ms slide |
| `BottomNav` | 3–4 ta ikonka + yozuv, savat soni nishoni |

`StatusBadge` ranglari (yagona ruxsat etilgan qo'shimcha ranglar, matn `text` rangda):

| Statuslar | Fon |
| --- | --- |
| `new`, `payment_review` | sariq `#FFF3CD` (dark: `#5C4A00`) |
| `awaiting_payment` | ko'k `#DCEBFF` (dark: `#1E3A5F`) |
| `paid`, `purchased`, `shipped`, `arrived` | binafsha `#EDE4FF` (dark: `#3B2A66`) |
| `delivered` | yashil `#DFF5E1` (dark: `#1F4D2B`) |
| `cancelled` | kulrang `#ECECEC` (dark: `#3A3A3A`) |

Dark varianti `tg.colorScheme === "dark"` bo'lganda ishlatiladi.

---

## 12. Yordamchi funksiyalar

```ts
// lib/format.ts
export const formatMoney = (x: number) => `${x.toLocaleString("ru-RU").replace(/\u00a0/g, " ")} so'm`; // 645000 -> "645 000 so'm"
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit" }).format(new Date(iso));                                       // "19.12.2026, 19:30"
export const normalizePhone = (raw: string) => {
  const d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("998")) return `+${d}`;
  if (d.length === 9) return `+998${d}`;
  return raw;
};

// lib/image.ts
export async function compressForUpload(file: File, opts: { maxSize: number; type: "image/webp" | "image/jpeg" }): Promise<File>
// browser-image-compression: maxWidthOrHeight = opts.maxSize, fileType = opts.type, initialQuality = 0.8, maxSizeMB = 1.5
// natija 5 MB dan katta bo'lsa toast "Rasm juda katta" va yuklanmaydi
```

---

## 13. Matnlar (`src/texts.ts`)

Barcha matnlar shu yerda guruhlab saqlanadi (`texts.catalog.searchPlaceholder`, `texts.cart.empty`, `texts.errors.network` va h.k.). Asosiylari:

| Kalit | Matn |
| --- | --- |
| `common.retry` | Qayta urinish |
| `common.save` | Saqlash |
| `common.saved` | Saqlandi |
| `common.copied` | Nusxalandi |
| `nav.catalog` / `nav.cart` / `nav.orders` / `nav.admin` | Katalog / Savat / Buyurtmalar / Admin |
| `catalog.search` | Qidirish... |
| `catalog.all` | Hammasi |
| `catalog.empty` | Hech narsa topilmadi |
| `catalog.orderingOff` | Hozircha buyurtma qabul qilinmayapti |
| `product.addToCart` | Savatga qo'shish |
| `product.goToCart` | Savatga o'tish |
| `product.added` | Savatga qo'shildi |
| `product.inStock` / `onOrder` / `outOfStock` | Mavjud / Buyurtma asosida / Tugagan |
| `cart.empty` | Savat bo'sh |
| `cart.checkout` | Rasmiylashtirish |
| `cart.estimateNote` | Yakuniy summa buyurtma tasdiqlanganda aniqlanadi. |
| `checkout.submit` | Buyurtma berish |
| `checkout.sharePhone` | Telegram raqamini ulashish |
| `checkout.success` | Buyurtma qabul qilindi! Admin tasdiqlagach to'lov ma'lumotlari shu yerda va botda chiqadi. |
| `orders.empty` | Hali buyurtma yo'q |
| `order.uploadReceipt` | Chekni yuklash |
| `order.receiptSent` | Chek yuborildi |
| `order.receiptRejected` | Chek tasdiqlanmadi. Summani tekshirib, qayta yuklang. |
| `order.cancel` | Bekor qilish |
| `order.cancelConfirm` | Buyurtma bekor qilinsinmi? |
| `admin.addProduct` | + Mahsulot qo'shish |
| `admin.addPhoto` | + Rasm |
| `admin.mainPhoto` | Asosiy |
| `admin.photosUploading` | Rasmlar yuklanmoqda... |
| `admin.hiddenInsteadOfDeleted` | Mahsulot buyurtmalarda bor, shuning uchun yashirildi |
| `admin.cardMissing` | Karta kiritilmaguncha buyurtmalarni tasdiqlab bo'lmaydi. |
| `errors.network` | Internet bilan bog'lanib bo'lmadi |
| `errors.validation` | Ma'lumotlar noto'g'ri kiritildi |
| `errors.openInTelegram` | Bu ilova Telegram ichida ishlaydi. Botni oching va «Do'kon» tugmasini bosing. |
| `errors.blocked` | Akkauntingiz bloklangan |

---

## 14. Amalga oshirish tartibi

Agent 7 bosqichni shu tartibda bajaradi, har biri alohida commit. Har bosqich telefonda, Telegram ichida tekshiriladi.

1. **Skelet.** Vite + React + TS + Tailwind, tema ranglari, `telegram/` wrapper, route tozalash, `HashRouter`, bo'sh sahifalar, `BottomNav`, `<PrimaryAction>`, `useBackButton()`, `OpenInTelegramPage`.
   - Tayyor, agar: oddiy brauzerda "Telegram ichida oching" chiqadi; Telegram ichida ilova ochiladi, pastki menyu ishlaydi, ichki sahifada Telegram "Orqaga" tugmasi chiqadi, dark rejimda ranglar to'g'ri.
2. **API klienti va kirish.** `api/client.ts`, `types.ts`, `auth.ts`, `AuthGate`, `session` store.
   - Tayyor, agar: Telegram ichida ochilganda login bo'ladi; admin akkauntida "Admin" bo'limi chiqadi, oddiy akkauntda chiqmaydi.
3. **Katalog va mahsulot.** Katalog, qidiruv, kategoriyalar, cheksiz scroll, mahsulot sahifasi.
   - Tayyor, agar: backend'dagi mahsulotlar rasmlari bilan ko'rinadi, qidiruv va kategoriya filtri ishlaydi.
4. **Savat va buyurtma berish.** `cart` store, savat, checkout, telefonni ulashish.
   - Tayyor, agar: buyurtma beriladi, adminga bot xabari keladi, savat tozalanadi va buyurtma sahifasi ochiladi; ilova yopilib ochilganda savat saqlanib qoladi.
5. **Buyurtmalarim va chek.** Buyurtmalar ro'yxati, buyurtma sahifasi, chek yuklash, bekor qilish.
   - Tayyor, agar: admin botda "Tasdiqlash" bosgach sahifada karta raqami chiqadi; chek yuklanadi va adminga boradi; bot xabaridagi "Chekni yuklash" tugmasi aynan shu buyurtma sahifasini ochadi.
6. **Admin: mahsulotlar va sozlamalar.** Admin bosh sahifa, mahsulotlar ro'yxati, mahsulot formasi (rasm yuklash, qoralama), sozlamalar, kategoriyalar.
   - Tayyor, agar: telefondan kameradan rasm olib mahsulot qo'shiladi va katalogda darhol ko'rinadi; ko'rinish kaliti ishlaydi; kategoriya qo'shiladi.
7. **Admin: buyurtmalar.** Filtrlar, buyurtma sahifasi, amallar, chek ko'rish, eslatma.
   - Tayyor, agar: buyurtmani `new` dan `delivered` gacha faqat panel orqali o'tkazish mumkin; har qadamda mijozga bot xabari keladi; bot xabaridagi "Panelda ochish" shu sahifani ochadi.

---

## 15. Yakuniy tekshiruv ro'yxati

- [ ] Har ekranda faqat bitta asosiy tugma bor
- [ ] Ilova Telegram'ning light va dark rejimida o'qiladi
- [ ] Barcha matnlar o'zbekcha, texnik kodlar foydalanuvchiga ko'rinmaydi
- [ ] Har ro'yxatda yuklanish, bo'sh va xato holatlari bor
- [ ] Inputlar 16px — iPhone'da bosganda sahifa kattalashib ketmaydi
- [ ] Narxlar `210 000 so'm` formatida
- [ ] `#/orders/<id>` va `#/admin/orders/<id>` havolalari bot tugmalaridan to'g'ri ochiladi
- [ ] Internet uzilganda ilova qotib qolmaydi, "Qayta urinish" chiqadi
- [ ] `npm run build` xatosiz, bundle 300 KB (gzip) dan kichik

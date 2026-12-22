// Faqat `npm run dev` da, Telegram'siz (localhost:5173) sinash uchun soxta API.
// Production build'ga kirmaydi (client.ts da import.meta.env.DEV sharti ichida).
import type {
  CategoryAdminOut, OrderAdminOut, OrderItemOut, OrderStatus, ProductAdminOut, ShopSettings, UserOut,
} from "../api/types";

const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "Yangi", awaiting_payment: "To'lov kutilmoqda", payment_review: "Chek tekshirilmoqda",
  paid: "To'lov qabul qilindi", purchased: "Sotib olindi", shipped: "Jo'natildi",
  arrived: "O'zbekistonga keldi", delivered: "Topshirildi", cancelled: "Bekor qilindi",
};
const NEXT: Record<OrderStatus, OrderStatus[]> = {
  new: ["awaiting_payment", "cancelled"], awaiting_payment: ["cancelled"],
  payment_review: ["paid", "awaiting_payment", "cancelled"], paid: ["purchased", "cancelled"],
  purchased: ["shipped"], shipped: ["arrived"], arrived: ["delivered"], delivered: [], cancelled: [],
};

const svg = (c: string, t: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="${c}"/><text x="300" y="320" font-size="48" text-anchor="middle" fill="white" font-family="Georgia">${t}</text></svg>`,
  );

const asAdmin = new URLSearchParams(location.search).get("as") !== "user";
const user: UserOut = {
  id: 1, telegram_id: 111, first_name: "Test", last_name: "User", username: "testuser",
  phone: "+998901234567", role: asAdmin ? "admin" : "user",
};

let settings: ShopSettings = {
  card_number: "8600123456789012", card_holder: "KAUN BEAUTY", delivery_fee: 30000,
  delivery_days_text: "10–20 kun", ordering_enabled: true,
};
let nextId = 100;
const cats: CategoryAdminOut[] = [
  { id: 1, name: "Yuz parvarishi", sort_order: 0, is_active: true, products_count: 3 },
  { id: 2, name: "Quyoshdan himoya", sort_order: 1, is_active: true, products_count: 1 },
  { id: 3, name: "Niqoblar", sort_order: 2, is_active: true, products_count: 2 },
];
const mk = (id: number, cat: number, name: string, brand: string, vol: string, price: number, old: number | null, av: ProductAdminOut["availability"], color: string): ProductAdminOut => {
  const im = { file_id: `f${id}`, url: svg(color, brand), width: 600, height: 600 };
  return {
    id, category_id: cat, name, brand, volume: vol, price, old_price: old, availability: av, main_image: im,
    description: "Namlantiruvchi parvarish vositasi.\nErtalab va kechqurun ishlatiladi.",
    category: { id: cat, name: cats.find((c) => c.id === cat)?.name ?? "" }, images: [im],
    is_visible: true, sort_order: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  };
};
const products: ProductAdminOut[] = [
  mk(1, 1, "Snail 96 Mucin Power Essence", "COSRX", "100 ml", 185000, 210000, "in_stock", "#8FAE8B"),
  mk(2, 1, "Low pH Good Morning Gel Cleanser", "COSRX", "150 ml", 120000, null, "in_stock", "#7C9B78"),
  mk(3, 2, "Relief Sun SPF50+", "Beauty of Joseon", "50 ml", 165000, null, "on_order", "#A3BE9F"),
  mk(4, 1, "Dive-In Hyaluronic Serum", "Torriden", "50 ml", 210000, 240000, "in_stock", "#6E9370"),
  mk(5, 3, "Green Tea Sleeping Mask", "Innisfree", "80 ml", 95000, null, "out_of_stock", "#93B08F"),
  mk(6, 3, "Pore Control Clay Mask", "Innisfree", "100 ml", 110000, null, "in_stock", "#85A581"),
];

const orders: OrderAdminOut[] = [];
const superReqs = [
  { id: 1, email: "owner@example.com", name: "Owner", status: "approved", created_at: new Date(Date.now() - 9 * 86400000).toISOString(), decided_at: new Date(Date.now() - 9 * 86400000).toISOString() },
  { id: 2, email: "new.person@gmail.com", name: "New Person", status: "pending", created_at: new Date(Date.now() - 86400000).toISOString(), decided_at: null as string | null },
  { id: 3, email: "other@gmail.com", name: null as string | null, status: "pending", created_at: new Date().toISOString(), decided_at: null as string | null },
];
function buildOrder(id: number, status: OrderStatus, items: [number, number][]): OrderAdminOut {
  const its: OrderItemOut[] = items.map(([pid, q]) => {
    const p = products.find((x) => x.id === pid) as ProductAdminOut;
    return { product_id: pid, product_name: `${p.name} ${p.volume ?? ""}`.trim(), unit_price: p.price, quantity: q, subtotal: p.price * q };
  });
  const itemsTotal = its.reduce((a, i) => a + i.subtotal, 0);
  const total = itemsTotal + settings.delivery_fee;
  const now = new Date().toISOString();
  return {
    id, status, status_label: STATUS_LABEL[status], items: its, items_total: itemsTotal, delivery_fee: settings.delivery_fee, total,
    customer_name: "Test User", phone: "+998901234567", region: "Toshkent shahri", address: "Chilonzor, 7-kvartal, 12-uy", comment: null,
    has_receipt: status !== "new" && status !== "awaiting_payment", cancel_reason: null,
    payment: status === "awaiting_payment" ? { card_number: settings.card_number.replace(/(\d{4})(?=\d)/g, "$1 "), card_holder: settings.card_holder, amount: total } : null,
    logs: [{ from_status: null, to_status: "new", note: null, created_at: now }], created_at: now, updated_at: now,
    user, admin_note: null, allowed_next: NEXT[status],
  };
}
orders.push(
  buildOrder(1043, "new", [[1, 1], [3, 2]]), buildOrder(1042, "awaiting_payment", [[4, 1]]),
  buildOrder(1041, "payment_review", [[2, 2]]), buildOrder(1040, "shipped", [[6, 1]]), buildOrder(1039, "delivered", [[1, 2]]),
);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const err = (status: number, code: string, message: string, fields: Record<string, string> | null = null) =>
  json({ detail: { code, message, fields } }, status);
const page = <T,>(all: T[], p: URLSearchParams) => {
  const pg = Number(p.get("page") ?? 1), limit = Number(p.get("limit") ?? 20);
  return { items: all.slice((pg - 1) * limit, pg * limit), total: all.length, page: pg, limit };
};
const toList = (o: OrderAdminOut) => ({ id: o.id, status: o.status, status_label: o.status_label, total: o.total, items_count: o.items.length, created_at: o.created_at, customer_name: o.customer_name, phone: o.phone });
function move(o: OrderAdminOut, to: OrderStatus, note: string | null = null) {
  o.logs.push({ from_status: o.status, to_status: to, note, created_at: new Date().toISOString() });
  o.status = to; o.status_label = STATUS_LABEL[to]; o.allowed_next = NEXT[to]; o.updated_at = new Date().toISOString();
  if (to === "awaiting_payment") o.payment = { card_number: settings.card_number.replace(/(\d{4})(?=\d)/g, "$1 "), card_holder: settings.card_holder, amount: o.total };
  else o.payment = null;
  if (to === "cancelled") o.cancel_reason = note;
}

export async function mockResponse(path: string, opts: { method?: string; body?: unknown; form?: FormData }): Promise<Response> {
  await new Promise((r) => setTimeout(r, 250));
  const method = opts.method ?? "GET";
  const url = new URL(path, "http://x");
  const p = url.pathname, q = url.searchParams;
  const body = (opts.body ?? {}) as Record<string, unknown>;
  let m: RegExpMatchArray | null;

  if (p === "/api/auth/telegram") return json({ access_token: "dev", token_type: "bearer", expires_in: 3600, user });
  if (p === "/api/me") return json(method === "PATCH" ? Object.assign(user, body) : user);
  if (p === "/api/shop-info") return json({ delivery_fee: settings.delivery_fee, delivery_days_text: settings.delivery_days_text, ordering_enabled: settings.ordering_enabled });
  if (p === "/api/categories") return json(cats.filter((c) => c.is_active).map(({ id, name }) => ({ id, name })));
  if (p === "/api/products") {
    let l = products.filter((x) => x.is_visible);
    if (q.get("category_id")) l = l.filter((x) => x.category_id === Number(q.get("category_id")));
    if (q.get("q")) l = l.filter((x) => `${x.name} ${x.brand}`.toLowerCase().includes((q.get("q") as string).toLowerCase()));
    return json(page(l, q));
  }
  if ((m = p.match(/^\/api\/products\/(\d+)$/))) { const x = products.find((i) => i.id === Number(m?.[1])); return x ? json(x) : err(404, "product_not_found", "Mahsulot topilmadi"); }

  if (p === "/api/orders" && method === "POST") {
    const items = (body.items as { product_id: number; quantity: number }[]).map((i) => [i.product_id, i.quantity] as [number, number]);
    const o = buildOrder(nextId++, "new", items);
    Object.assign(o, { customer_name: body.customer_name, phone: body.phone, region: body.region, address: body.address, comment: body.comment ?? null });
    orders.unshift(o);
    return json(o, 201);
  }
  if (p === "/api/orders") return json(page(orders.map(toList), q));
  if ((m = p.match(/^\/api\/orders\/(\d+)(\/receipt|\/cancel)?$/))) {
    const o = orders.find((i) => i.id === Number(m?.[1]));
    if (!o) return err(404, "order_not_found", "Buyurtma topilmadi");
    if (m[2] === "/receipt") { o.has_receipt = true; move(o, "payment_review"); }
    if (m[2] === "/cancel") move(o, "cancelled", (body.reason as string) ?? null);
    return json(o);
  }

  if (p === "/api/superadmin/google") return json({ status: "approved", access_token: "dev-superadmin", is_owner: true });
  if (p === "/api/superadmin/me") return json({ email: "dev@example.com", is_owner: true });
  if (p === "/api/superadmin/requests") {
    const st = q.get("status");
    return json(superReqs.filter((r) => !st || r.status === st));
  }
  if ((m = p.match(/^\/api\/superadmin\/requests\/(\d+)\/(approve|reject)$/))) {
    const r = superReqs.find((i) => i.id === Number(m?.[1]));
    if (!r) return err(404, "not_found", "Topilmadi");
    r.status = m[2] === "approve" ? "approved" : "rejected";
    r.decided_at = new Date().toISOString();
    return json(r);
  }
  if (p === "/api/superadmin/users" || (asAdmin && p === "/api/admin/users")) {
    const names = ["Aziza Karimova", "Jasur Toshev", "Malika Yusupova", "Bobur Aliyev", "Dilnoza Rahimova", "Sardor Umarov", "Nodira Saidova"];
    const all = Array.from({ length: 27 }, (_, i) => ({
      id: i + 1, telegram_id: 1000 + i, first_name: names[i % names.length].split(" ")[0], last_name: names[i % names.length].split(" ")[1],
      username: i % 3 === 0 ? null : `user${i + 1}`, phone: i % 4 === 0 ? null : `+99890123${String(4000 + i)}`,
      role: i === 0 ? "admin" : "user", created_at: new Date(Date.now() - i * 86400000).toISOString(), orders_count: i % 5,
    })).filter((u) => !q.get("q") || `${u.first_name} ${u.last_name} ${u.username ?? ""} ${u.phone ?? ""}`.toLowerCase().includes((q.get("q") as string).toLowerCase()));
    return json(page(all, q));
  }
  if (!asAdmin && p.startsWith("/api/admin")) return err(403, "forbidden", "Ruxsat yo'q");
  if (p === "/api/admin/uploads") {
    const f = opts.form?.get("file");
    const id = `up${nextId++}`;
    return json({ file_id: id, file_unique_id: id, width: 1080, height: 1080, url: f instanceof File ? URL.createObjectURL(f) : svg("#999", "foto") }, 201);
  }
  if (p === "/api/admin/stats") return json({ today_orders: 3, today_total: 540000, month_orders: 41, month_total: 7350000, needs_action: orders.filter((o) => o.status === "new" || o.status === "payment_review").length });
  if (p === "/api/admin/settings") { if (method === "PUT") settings = body as unknown as ShopSettings; return json(settings); }
  if (p === "/api/admin/categories" && method === "GET") return json(cats);
  if (p === "/api/admin/categories" && method === "POST") { const c = { id: nextId++, name: body.name as string, sort_order: 0, is_active: true, products_count: 0 }; cats.push(c); return json(c, 201); }
  if ((m = p.match(/^\/api\/admin\/categories\/(\d+)$/))) {
    const i = cats.findIndex((c) => c.id === Number(m?.[1]));
    if (method === "DELETE") { if (cats[i].products_count > 0) return err(409, "category_not_empty", "Kategoriyada mahsulot bor"); cats.splice(i, 1); return new Response(null, { status: 204 }); }
    Object.assign(cats[i], body); return json(cats[i]);
  }
  if (p === "/api/admin/products" && method === "GET") {
    let l = products;
    if (q.get("q")) l = l.filter((x) => x.name.toLowerCase().includes((q.get("q") as string).toLowerCase()));
    return json(page(l, q));
  }
  if (p === "/api/admin/products" && method === "POST") {
    const imgs = (body.images as { file_id: string; width: number; height: number }[]) ?? [];
    const x = mk(nextId++, body.category_id as number, body.name as string, (body.brand as string) ?? "", (body.volume as string) ?? "", body.price as number, (body.old_price as number) ?? null, (body.availability as ProductAdminOut["availability"]) ?? "in_stock", "#8FAE8B");
    x.description = (body.description as string) ?? ""; x.is_visible = body.is_visible !== false;
    x.images = imgs.map((i) => ({ ...i, url: i.file_id })); x.main_image = x.images[0] ?? null;
    products.unshift(x); return json(x, 201);
  }
  if ((m = p.match(/^\/api\/admin\/products\/(\d+)$/))) {
    const i = products.findIndex((x) => x.id === Number(m?.[1]));
    if (i < 0) return err(404, "product_not_found", "Mahsulot topilmadi");
    if (method === "DELETE") { products.splice(i, 1); return json({ deleted: true, hidden: false }); }
    if (method === "PATCH") Object.assign(products[i], body);
    return json(products[i]);
  }
  if (p === "/api/admin/orders") {
    const st = q.getAll("status");
    let l = orders.filter((o) => !st.length || st.includes(o.status));
    if (q.get("q")) l = l.filter((o) => `${o.id} ${o.phone}`.includes(q.get("q") as string));
    return json(page(l.map(toList), q));
  }
  if ((m = p.match(/^\/api\/admin\/orders\/(\d+)(\/status|\/note|\/receipt)?$/))) {
    const o = orders.find((i) => i.id === Number(m?.[1]));
    if (!o) return err(404, "order_not_found", "Buyurtma topilmadi");
    if (m[2] === "/receipt") return new Response(await (await fetch(svg("#cfd8cc", "CHEK"))).blob());
    if (m[2] === "/status") {
      const to = body.status as OrderStatus;
      if (to === "awaiting_payment" && (!settings.card_number || !settings.card_holder)) return err(409, "settings_incomplete", "Avval sozlamalarda kartani kiriting");
      move(o, to, (body.note as string) ?? null);
    }
    if (m[2] === "/note") o.admin_note = body.admin_note as string;
    return json(o);
  }
  return err(404, "not_found", `Mock: ${method} ${p}`);
}

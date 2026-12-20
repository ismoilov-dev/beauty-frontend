import type { OrderStatus } from "./api/types";

export const REGIONS = [
  "Toshkent shahri", "Toshkent viloyati", "Andijon", "Buxoro", "Farg'ona",
  "Jizzax", "Xorazm", "Namangan", "Navoiy", "Qashqadaryo",
  "Qoraqalpog'iston Respublikasi", "Samarqand", "Sirdaryo", "Surxondaryo",
] as const;

export const STATUS_GROUPS: ReadonlyArray<{ key: string; label: string; statuses: readonly OrderStatus[] }> = [
  { key: "waiting", label: "Kutmoqda", statuses: ["new", "payment_review"] },
  { key: "payment", label: "To'lov", statuses: ["awaiting_payment"] },
  { key: "active", label: "Jarayonda", statuses: ["paid", "purchased", "shipped", "arrived"] },
  { key: "done", label: "Yakunlangan", statuses: ["delivered", "cancelled"] },
  { key: "all", label: "Hammasi", statuses: [] },
];

export function adminActionLabel(from: OrderStatus, to: OrderStatus): string {
  if (to === "awaiting_payment") return from === "payment_review" ? "Chek noto'g'ri" : "Tasdiqlash";
  return (
    ({
      paid: "To'lov keldi", purchased: "Sotib olindi", shipped: "Jo'natildi",
      arrived: "O'zbekistonga keldi", delivered: "Topshirildi", cancelled: "Bekor qilish",
    } as Record<string, string>)[to] ?? to
  );
}

export const LIMITS = { qtyMin: 1, qtyMax: 20, cartLines: 30, maxImages: 5, pageSize: 20 };

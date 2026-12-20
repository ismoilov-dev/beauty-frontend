import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LIMITS } from "../constants";

export interface CartLine {
  product_id: number; name: string; volume: string | null; price: number; image_url: string | null; quantity: number;
}
type NewLine = Omit<CartLine, "quantity">;

const clamp = (q: number) => Math.min(LIMITS.qtyMax, Math.max(LIMITS.qtyMin, q));

interface CartState {
  lines: CartLine[];
  add(p: NewLine, qty: number): void;
  setQty(id: number, qty: number): void;
  remove(id: number): void;
  clear(): void;
  count(): number;
  estimatedTotal(): number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      add: (p, qty) =>
        set((s) => {
          const ex = s.lines.find((l) => l.product_id === p.product_id);
          if (ex) return { lines: s.lines.map((l) => (l === ex ? { ...l, ...p, quantity: clamp(ex.quantity + qty) } : l)) };
          if (s.lines.length >= LIMITS.cartLines) return s;
          return { lines: [...s.lines, { ...p, quantity: clamp(qty) }] };
        }),
      setQty: (id, qty) => set((s) => ({ lines: s.lines.map((l) => (l.product_id === id ? { ...l, quantity: clamp(qty) } : l)) })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.product_id !== id) })),
      clear: () => set({ lines: [] }),
      count: () => get().lines.reduce((a, l) => a + l.quantity, 0),
      estimatedTotal: () => get().lines.reduce((a, l) => a + l.price * l.quantity, 0),
    }),
    { name: "kaun-cart" },
  ),
);

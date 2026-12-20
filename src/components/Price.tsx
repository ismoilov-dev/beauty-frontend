import { formatMoney } from "../lib/format";

export function Price({ price, oldPrice, big = false }: { price: number; oldPrice?: number | null; big?: boolean }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-bold ${big ? "text-title" : ""}`}>{formatMoney(price)}</span>
      {oldPrice != null && <span className="text-small text-hint line-through">{formatMoney(oldPrice)}</span>}
    </div>
  );
}

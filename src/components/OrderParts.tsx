import type { OrderOut } from "../api/types";
import { STATUS_LABELS, texts } from "../texts";
import { formatDate, formatMoney } from "../lib/format";

export function OrderItemsBlock({ o }: { o: OrderOut }) {
  return (
    <div className="space-y-3">
      <h2 className="px-1 font-bold">{texts.order.products}</h2>
      {o.items.map((it, i) => (
        <section key={i} className="flex items-center justify-between gap-3 rounded-2xl bg-bg p-4 shadow-sm">
          <div className="min-w-0">
            <div className="font-semibold">{it.product_name}</div>
            <div className="text-small text-hint">{it.quantity} × {formatMoney(it.unit_price)}</div>
          </div>
          <div className="shrink-0 font-semibold">{formatMoney(it.subtotal)}</div>
        </section>
      ))}
      <section className="space-y-1 rounded-2xl bg-bg p-4 text-small shadow-sm">
        <div className="flex justify-between"><span>{texts.order.itemsTotal}</span><span>{formatMoney(o.items_total)}</span></div>
        <div className="flex justify-between"><span>{texts.order.deliveryFee}</span><span>{formatMoney(o.delivery_fee)}</span></div>
        <div className="flex justify-between border-t border-hint/10 pt-2 text-base font-bold"><span>{texts.order.total}</span><span>{formatMoney(o.total)}</span></div>
      </section>
    </div>
  );
}

export function DeliveryBlock({ o }: { o: OrderOut }) {
  return (
    <section className="space-y-1 rounded-2xl bg-bg p-4 shadow-sm">
      <h2 className="font-bold">{texts.order.deliveryInfo}</h2>
      <div>{o.customer_name}</div>
      <div>{o.phone}</div>
      <div>{o.region}, {o.address}</div>
      {o.comment && <div className="text-small text-hint">{texts.order.comment}: {o.comment}</div>}
    </section>
  );
}

export function HistoryBlock({ o }: { o: OrderOut }) {
  const logs = [...o.logs].reverse();
  return (
    <section className="space-y-2 rounded-2xl bg-bg p-4 shadow-sm">
      <h2 className="font-bold">{texts.order.history}</h2>
      {logs.map((l, i) => (
        <div key={i} className="flex justify-between gap-3 text-small">
          <span>{STATUS_LABELS[l.to_status] ?? l.to_status}</span>
          <span className="text-hint">{formatDate(l.created_at)}</span>
        </div>
      ))}
    </section>
  );
}

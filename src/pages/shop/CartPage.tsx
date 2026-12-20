import { useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { texts } from "../../texts";
import { useCart } from "../../store/cart";
import { useShopInfo } from "../../hooks/useShop";
import { PrimaryAction } from "../../telegram/MainButton";
import { confirmDialog } from "../../telegram/webapp";
import { formatMoney } from "../../lib/format";
import { ImageBox } from "../../components/ImageBox";
import { QuantityStepper } from "../../components/QuantityStepper";
import { EmptyState } from "../../components/EmptyState";

export default function CartPage() {
  const navigate = useNavigate();
  const lines = useCart((s) => s.lines);
  const { setQty, remove } = useCart.getState();
  const shop = useShopInfo();
  const items = lines.reduce((a, l) => a + l.price * l.quantity, 0);
  const fee = shop.data?.delivery_fee ?? 0;

  if (lines.length === 0) return <EmptyState text={texts.cart.empty} linkText={texts.cart.toCatalog} to="/" />;

  const askRemove = async (id: number) => { if (await confirmDialog(texts.cart.removeConfirm)) remove(id); };
  const change = (id: number, q: number) => { if (q < 1) void askRemove(id); else setQty(id, q); };

  return (
    <div className="space-y-4 p-3">
      <div className="divide-y divide-hint/10 rounded-2xl bg-bg px-3 shadow-sm">
        {lines.map((l) => (
          <div key={l.product_id} className="flex min-h-[72px] items-center gap-3 py-3">
            <ImageBox src={l.image_url} className="w-14 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="truncate">{l.name}</div>
              {l.volume && <div className="text-small text-hint">{l.volume}</div>}
              <div className="text-small">{formatMoney(l.price)}</div>
            </div>
            <QuantityStepper value={l.quantity} onChange={(q) => change(l.product_id, q)} />
            <button type="button" onClick={() => void askRemove(l.product_id)} className="flex h-11 w-11 items-center justify-center text-hint" aria-label="o'chirish">
              <Trash2 size={20} />
            </button>
          </div>
        ))}
      </div>
      <div className="space-y-2 rounded-2xl bg-bg p-4 shadow-sm">
        <div className="flex justify-between"><span>{texts.cart.items}</span><span>{formatMoney(items)}</span></div>
        <div className="flex justify-between"><span>{texts.cart.delivery}</span><span>{formatMoney(fee)}</span></div>
        <div className="flex justify-between border-t border-hint/10 pt-2 text-title font-bold"><span>{texts.cart.total}</span><span>{formatMoney(items + fee)}</span></div>
      </div>
      <p className="text-small text-hint">{texts.cart.estimateNote}</p>
      <PrimaryAction
        text={`${texts.cart.checkout} · ${formatMoney(items + fee)}`}
        disabled={shop.data?.ordering_enabled === false}
        onClick={() => navigate("/checkout")}
      />
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { texts } from "../../texts";
import { useProduct, useShopInfo } from "../../hooks/useShop";
import { useCart } from "../../store/cart";
import { haptic } from "../../telegram/webapp";
import { PrimaryAction } from "../../telegram/MainButton";
import { formatMoney } from "../../lib/format";
import { ImageBox } from "../../components/ImageBox";
import { Price } from "../../components/Price";
import { QuantityStepper } from "../../components/QuantityStepper";
import { Skeleton } from "../../components/Skeleton";
import { ErrorState } from "../../components/ErrorState";
import { toast } from "../../components/Toast";

export default function ProductPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const { data: p, isPending, isError, refetch } = useProduct(id);
  const shop = useShopInfo();
  const inCart = useCart((s) => s.lines.find((l) => l.product_id === id));
  const add = useCart((s) => s.add);
  const setQty = useCart((s) => s.setQty);
  const [qty, setLocalQty] = useState(1);
  const [idx, setIdx] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => { if (inCart) setLocalQty(inCart.quantity); }, [inCart?.quantity]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isPending) return <div className="space-y-3 p-3"><Skeleton className="aspect-square" /><Skeleton className="h-6 w-2/3" /><Skeleton className="h-6 w-1/3" /></div>;
  if (isError) return <ErrorState onRetry={() => void refetch()} />;

  const out = p.availability === "out_of_stock";
  const avail = p.availability === "in_stock" ? texts.product.inStock : out ? texts.product.outOfStock : texts.product.onOrder;
  const images = p.images.length ? p.images : p.main_image ? [p.main_image] : [];

  const onQty = (q: number) => {
    const v = Math.min(20, Math.max(1, q));
    setLocalQty(v);
    if (inCart) setQty(id, v);
  };
  const onMain = () => {
    if (out) return;
    if (inCart) { navigate("/cart"); return; }
    add({ product_id: p.id, name: p.name, volume: p.volume, price: p.price, image_url: p.main_image?.url ?? null }, qty);
    haptic.success();
    toast(texts.product.added);
  };

  return (
    <div>
      <div
        ref={scroller}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
        onScroll={(e) => setIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {images.length ? images.map((im) => (
          <div key={im.file_id} className="w-full shrink-0 snap-center"><ImageBox src={im.url} alt={p.name} rounded="rounded-none" /></div>
        )) : <div className="w-full shrink-0"><ImageBox rounded="rounded-none" /></div>}
      </div>
      {images.length > 1 && (
        <div className="flex justify-center gap-1.5 py-2">
          {images.map((_, i) => <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === idx ? "bg-accent" : "bg-hint opacity-40"}`} />)}
        </div>
      )}
      <div className="relative -mt-5 space-y-4 rounded-t-3xl bg-bg p-4 pb-6">
        <div>
          {p.brand && <div className="text-small text-hint">{p.brand}</div>}
          <h1 className="font-serif text-[26px] font-bold leading-tight">{p.name}</h1>
          {p.volume && <div className="text-hint">{p.volume}</div>}
        </div>
        <Price price={p.price} oldPrice={p.old_price} big />
        <div className={`inline-block rounded-full px-3 py-1 text-small ${out ? "bg-danger/10 text-danger" : "bg-bg-2 text-hint"}`}>{avail}</div>
        {!out && <QuantityStepper value={qty} onChange={onQty} />}
        {p.description && <p className="whitespace-pre-line">{p.description}</p>}
        {shop.data && (
          <div className="rounded-xl bg-bg-2 px-3 py-2.5 text-small text-hint">{texts.product.delivery} {shop.data.delivery_days_text}</div>
        )}
      </div>
      <PrimaryAction
        text={out ? texts.product.outOfStock : inCart ? texts.product.goToCart : `${texts.product.addToCart} · ${formatMoney(p.price * qty)}`}
        disabled={out}
        onClick={onMain}
      />
    </div>
  );
}

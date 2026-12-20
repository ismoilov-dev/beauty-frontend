import { Link } from "react-router-dom";
import type { ProductListItem } from "../api/types";
import { texts } from "../texts";
import { ImageBox } from "./ImageBox";
import { Price } from "./Price";

export function ProductCard({ p }: { p: ProductListItem }) {
  const out = p.availability === "out_of_stock";
  return (
    <Link to={`/product/${p.id}`} className="block overflow-hidden rounded-2xl bg-bg shadow-sm active:opacity-80">
      <div className={`relative ${out ? "opacity-50" : ""}`}>
        <ImageBox src={p.main_image?.url} alt={p.name} rounded="rounded-none" />
      </div>
      <div className="space-y-1 p-3">
        {p.brand && <div className="text-[12px] font-semibold uppercase tracking-wide text-hint">{p.brand}</div>}
        <div className="line-clamp-2 min-h-[2.75rem] leading-snug">{p.name}{p.volume ? ` ${p.volume}` : ""}</div>
        <Price price={p.price} oldPrice={p.old_price} />
        {p.availability === "on_order" && <span className="inline-block rounded-md bg-bg-2 px-2 py-0.5 text-small text-hint">{texts.catalog.onOrder}</span>}
        {out && <span className="inline-block rounded-md bg-bg-2 px-2 py-0.5 text-small text-hint">{texts.catalog.outOfStock}</span>}
      </div>
    </Link>
  );
}

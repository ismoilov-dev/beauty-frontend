import type { ReactNode } from "react";
import { texts } from "../texts";

export function BrandHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="rounded-b-3xl bg-brand px-4 pb-4 pt-5 text-white">
      <div className="flex items-center gap-3">
        <img src="/logo.png" alt="" className="h-12 w-12 rounded-full" />
        <div className="leading-none">
          <div className="font-serif text-[30px] font-semibold tracking-wide">{texts.brand.name}</div>
          <div className="mt-1 text-[11px] tracking-[0.45em]">{texts.brand.sub}</div>
        </div>
      </div>
      <p className="mt-2 text-small opacity-90">{texts.brand.tagline}</p>
      {children && <div className="mt-3 space-y-3">{children}</div>}
    </header>
  );
}

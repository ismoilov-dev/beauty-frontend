import type { ReactNode } from "react";

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-small font-medium text-hint">{label}</span>
      {children}
      {error && <span className="mt-1 block text-small text-danger">{error}</span>}
    </label>
  );
}

export const inputCls =
  "min-h-[48px] w-full rounded-xl border border-hint/20 bg-bg px-3.5 py-2.5 text-text outline-none placeholder:text-hint/70 focus:border-accent";

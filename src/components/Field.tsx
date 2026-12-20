import type { ReactNode } from "react";

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-small text-hint">{label}</span>
      {children}
      {error && <span className="mt-1 block text-small text-danger">{error}</span>}
    </label>
  );
}

export const inputCls =
  "min-h-[44px] w-full rounded-xl border border-transparent bg-bg-2 px-3 py-2 text-text outline-none focus:border-accent";

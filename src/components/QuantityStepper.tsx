import { Minus, Plus } from "lucide-react";
import { LIMITS } from "../constants";

export function QuantityStepper({ value, onChange }: { value: number; onChange: (q: number) => void }) {
  const btn = "flex h-9 w-9 items-center justify-center rounded-lg bg-bg-2 disabled:opacity-40";
  return (
    <div className="inline-flex items-center gap-3">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} aria-label="-"><Minus size={18} /></button>
      <span className="w-6 text-center">{value}</span>
      <button type="button" className={btn} disabled={value >= LIMITS.qtyMax} onClick={() => onChange(value + 1)} aria-label="+"><Plus size={18} /></button>
    </div>
  );
}

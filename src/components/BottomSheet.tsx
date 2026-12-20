import type { ReactNode } from "react";

export function BottomSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end bg-black/40" onClick={onClose}>
      <div className="sheet-in mx-auto max-h-[85vh] w-full max-w-[480px] space-y-3 overflow-y-auto rounded-t-2xl bg-bg p-4" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

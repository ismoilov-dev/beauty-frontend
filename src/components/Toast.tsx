import { useEffect } from "react";
import { create } from "zustand";

interface ToastState { msg: string | null; id: number; show(m: string): void; hide(): void }
export const useToast = create<ToastState>((set) => ({
  msg: null, id: 0,
  show: (m) => set((s) => ({ msg: m, id: s.id + 1 })),
  hide: () => set({ msg: null }),
}));
export const toast = (m: string) => useToast.getState().show(m);

export function ToastHost() {
  const { msg, id, hide } = useToast();
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(hide, 2500);
    return () => clearTimeout(t);
  }, [msg, id, hide]);
  if (!msg) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      <div className="rounded-xl bg-text px-4 py-2 text-small text-bg">{msg}</div>
    </div>
  );
}

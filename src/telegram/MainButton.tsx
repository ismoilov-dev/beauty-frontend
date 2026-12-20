import { useEffect, useRef } from "react";
import { BRAND, getTg, isDark, supports } from "./webapp";

interface Props { text: string; onClick: () => void; loading?: boolean; disabled?: boolean }

// Bir vaqtda faqat bitta <PrimaryAction> render qilinadi.
export function PrimaryAction({ text, onClick, loading = false, disabled = false }: Props) {
  const native = supports("6.0");
  const cb = useRef(onClick);
  cb.current = onClick;

  useEffect(() => {
    if (!native) return;
    const tg = getTg();
    if (!tg) return;
    const handler = () => cb.current();
    try {
      tg.MainButton.onClick(handler);
      tg.MainButton.show();
    } catch { /* ignore */ }
    return () => {
      try { tg.MainButton.offClick(handler); tg.MainButton.hideProgress(); tg.MainButton.hide(); } catch { /* ignore */ }
    };
  }, [native]);

  useEffect(() => {
    if (!native) return;
    const tg = getTg();
    if (!tg) return;
    try {
      const t = isDark() ? BRAND.dark : BRAND.light;
      tg.MainButton.setParams({ color: t.accent, text_color: t.accentText });
      tg.MainButton.setText(text);
      if (disabled || loading) tg.MainButton.disable(); else tg.MainButton.enable();
      if (loading) tg.MainButton.showProgress(false); else tg.MainButton.hideProgress();
    } catch { /* ignore */ }
  }, [native, text, loading, disabled]);

  if (native) return <div className="h-20" aria-hidden />;
  return (
    <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 bg-bg p-3">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        className="h-12 w-full rounded-xl bg-accent text-accent-text disabled:opacity-50"
      >
        {loading ? "..." : text}
      </button>
    </div>
  );
}

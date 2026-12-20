export interface TgButton {
  setText(text: string): void;
  show(): void; hide(): void;
  enable(): void; disable(): void;
  showProgress(leaveActive?: boolean): void; hideProgress(): void;
  onClick(cb: () => void): void; offClick(cb: () => void): void;
  isVisible: boolean;
}
export interface TgContactEvent { status: "sent" | "cancelled"; responseUnsafe?: { contact?: { phone_number: string } } }
export interface TgWebApp {
  initData: string;
  initDataUnsafe: { user?: { id: number; first_name: string; last_name?: string; username?: string } };
  version: string;
  colorScheme: "light" | "dark";
  ready(): void; expand(): void; close(): void;
  isVersionAtLeast(v: string): boolean;
  MainButton: TgButton;
  BackButton: { show(): void; hide(): void; onClick(cb: () => void): void; offClick(cb: () => void): void };
  HapticFeedback: {
    impactOccurred(style: "light" | "medium" | "heavy"): void;
    notificationOccurred(type: "success" | "error" | "warning"): void;
  };
  showConfirm(message: string, cb: (ok: boolean) => void): void;
  showAlert(message: string, cb?: () => void): void;
  requestContact(cb?: (shared: boolean) => void): void;
  requestWriteAccess(cb?: (granted: boolean) => void): void;
  onEvent(event: "contactRequested", cb: (e: TgContactEvent) => void): void;
  offEvent(event: "contactRequested", cb: (e: TgContactEvent) => void): void;
  openTelegramLink(url: string): void;
}
declare global { interface Window { Telegram?: { WebApp: TgWebApp } } }

export const getTg = (): TgWebApp | undefined => window.Telegram?.WebApp;

export function supports(v: string): boolean {
  try { return !!getTg()?.isVersionAtLeast(v); } catch { return false; }
}

function safe(fn: () => void) { try { fn(); } catch { /* eski Telegram versiyasi */ } }

export const haptic = {
  light: () => safe(() => getTg()?.HapticFeedback.impactOccurred("light")),
  success: () => safe(() => getTg()?.HapticFeedback.notificationOccurred("success")),
  error: () => safe(() => getTg()?.HapticFeedback.notificationOccurred("error")),
};

export function confirmDialog(text: string): Promise<boolean> {
  return new Promise((resolve) => {
    const tg = getTg();
    if (tg && supports("6.2")) {
      try { tg.showConfirm(text, (ok) => resolve(ok)); return; } catch { /* pastga */ }
    }
    resolve(window.confirm(text));
  });
}

export function isDark(): boolean { return getTg()?.colorScheme === "dark"; }

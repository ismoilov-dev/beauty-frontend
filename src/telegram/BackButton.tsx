import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getTg, supports } from "./webapp";

const MAIN_PATHS = ["/", "/cart", "/orders", "/account", "/admin", "/admin/products", "/admin/orders", "/admin/users", "/admin/settings"];

export function useBackButton() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!supports("6.1")) return;
    const tg = getTg();
    if (!tg) return;
    const isMain = MAIN_PATHS.includes(pathname);
    const handler = () => {
      if (window.history.length > 1) navigate(-1);
      else navigate(pathname.startsWith("/admin") ? "/admin" : "/");
    };
    try {
      if (isMain) { tg.BackButton.hide(); return; }
      tg.BackButton.show();
      tg.BackButton.onClick(handler);
    } catch { /* ignore */ }
    return () => { try { tg.BackButton.offClick(handler); } catch { /* ignore */ } };
  }, [pathname, navigate]);
}

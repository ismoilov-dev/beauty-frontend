import { NavLink, useLocation } from "react-router-dom";
import { LayoutGrid, ShoppingCart, ClipboardList, Settings, Home, Package, User, Users } from "lucide-react";
import { texts } from "../texts";
import { useCart } from "../store/cart";
import { useSession } from "../store/session";

const USER_PATHS = ["/", "/cart", "/orders", "/account"];
const ADMIN_PATHS = ["/admin", "/admin/products", "/admin/orders", "/admin/users", "/admin/settings"];

export function BottomNav() {
  const { pathname } = useLocation();
  const count = useCart((s) => s.lines.reduce((a, l) => a + l.quantity, 0));
  const isAdmin = useSession((s) => s.user?.role === "admin");
  if (!(isAdmin ? ADMIN_PATHS : USER_PATHS).includes(pathname)) return null;

  const items = isAdmin
    ? [
        { to: "/admin", label: texts.nav.home, icon: Home, badge: 0 },
        { to: "/admin/products", label: texts.admin.products, icon: Package, badge: 0 },
        { to: "/admin/orders", label: texts.admin.orders, icon: ClipboardList, badge: 0 },
        { to: "/admin/users", label: texts.admin.usersNav, icon: Users, badge: 0 },
        { to: "/admin/settings", label: texts.admin.settings, icon: Settings, badge: 0 },
      ]
    : [
        { to: "/", label: texts.nav.catalog, icon: LayoutGrid, badge: 0 },
        { to: "/cart", label: texts.nav.cart, icon: ShoppingCart, badge: count },
        { to: "/orders", label: texts.nav.orders, icon: ClipboardList, badge: 0 },
        { to: "/account", label: texts.nav.account, icon: User, badge: 0 },
      ];
  return (
    <nav className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-[480px] -translate-x-1/2 border-t border-hint/15 bg-bg pb-[env(safe-area-inset-bottom)]">
      {items.map(({ to, label, icon: Icon, badge }) => (
        <NavLink
          key={to} to={to} end
          className={({ isActive }) => `relative flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 text-small ${isActive ? "text-accent" : "text-hint"}`}
        >
          <Icon size={22} strokeWidth={2} />
          <span className="text-[12px] font-medium">{label}</span>
          {badge > 0 && (
            <span className="absolute right-[28%] top-1 min-w-[18px] rounded-full bg-accent px-1 text-center text-[11px] leading-[18px] text-accent-text">{badge}</span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

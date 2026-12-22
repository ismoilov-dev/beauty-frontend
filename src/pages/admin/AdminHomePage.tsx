import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Package, ClipboardList, Settings, Users } from "lucide-react";
import { texts } from "../../texts";
import { useAdminStats } from "../../hooks/useAdmin";
import { PrimaryAction } from "../../telegram/MainButton";
import { formatMoney } from "../../lib/format";
import { Skeleton } from "../../components/Skeleton";
import { ErrorState } from "../../components/ErrorState";

export default function AdminHomePage() {
  const navigate = useNavigate();
  const { data: s, isPending, isError, refetch } = useAdminStats();
  const rows = [
    { to: "/admin/products", label: texts.admin.products, icon: Package },
    { to: "/admin/orders", label: texts.admin.orders, icon: ClipboardList },
    { to: "/admin/users", label: texts.admin.users, icon: Users },
    { to: "/admin/settings", label: texts.admin.settings, icon: Settings },
  ];
  return (
    <div className="space-y-4 p-3">
      {isPending ? <Skeleton className="h-24" /> : isError ? <ErrorState onRetry={() => void refetch()} /> : (
        <>
          <div className="grid grid-cols-3 gap-2 text-small">
            <div className="rounded-2xl bg-bg p-3 shadow-sm"><div className="text-hint">{texts.admin.today}</div><div>{s.today_orders} {texts.admin.pieces}</div><div>{formatMoney(s.today_total)}</div></div>
            <div className="rounded-2xl bg-bg p-3 shadow-sm"><div className="text-hint">{texts.admin.month}</div><div>{s.month_orders} {texts.admin.pieces}</div><div>{formatMoney(s.month_total)}</div></div>
            <div className="rounded-2xl bg-bg p-3 shadow-sm"><div className="text-hint">{texts.admin.waiting}</div><div className="text-title font-bold">{s.needs_action}</div></div>
          </div>
          {s.needs_action > 0 && (
            <Link to="/admin/orders" className="flex min-h-[44px] items-center text-accent">{s.needs_action} {texts.admin.waitingRow}</Link>
          )}
        </>
      )}
      <div className="divide-y divide-hint/10 rounded-2xl bg-bg px-4 shadow-sm">
        {rows.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="flex min-h-[52px] items-center gap-3">
            <Icon size={22} className="text-hint" /><span className="flex-1">{label}</span><ChevronRight size={20} className="text-hint" />
          </Link>
        ))}
      </div>
      <PrimaryAction text={texts.admin.addProduct} onClick={() => navigate("/admin/products/new")} />
    </div>
  );
}

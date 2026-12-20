import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { texts } from "../../texts";
import { useSession } from "../../store/session";
import { useMyOrders } from "../../hooks/useShop";
import { updateMe } from "../../api/auth";
import { ApiError } from "../../api/client";
import { haptic } from "../../telegram/webapp";
import { formatDay, formatMoney } from "../../lib/format";
import { Field, inputCls } from "../../components/Field";
import { StatusBadge } from "../../components/StatusBadge";
import { Skeleton } from "../../components/Skeleton";
import { toast } from "../../components/Toast";

const T = texts.account;
const schema = z.object({
  first_name: z.string().trim().min(1, T.errFirst).max(64, T.errFirst),
  last_name: z.string().trim().max(64, T.errLast),
  phone: z.string().refine((v) => v === "" || v === "+998" || /^\+998\d{9}$/.test(v), T.errPhone),
});
type Form = z.infer<typeof schema>;

export default function AccountPage() {
  const user = useSession((s) => s.user);
  const orders = useMyOrders();
  const recent = orders.data?.pages[0]?.items.slice(0, 5) ?? [];
  const total = orders.data?.pages[0]?.total ?? 0;

  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { first_name: user?.first_name ?? "", last_name: user?.last_name ?? "", phone: user?.phone ?? "+998" },
  });

  const save = useMutation({
    mutationFn: (f: Form) => {
      const phone = f.phone === "" || f.phone === "+998" ? null : f.phone;
      return updateMe({ first_name: f.first_name.trim(), last_name: f.last_name.trim() || null, phone });
    },
    onSuccess: (u) => {
      useSession.getState().setUser(u);
      reset({ first_name: u.first_name, last_name: u.last_name ?? "", phone: u.phone ?? "+998" });
      haptic.success();
      toast(T.saved);
    },
    onError: (e) => { haptic.error(); toast(e instanceof ApiError ? e.message : texts.errors.unknown); },
  });

  if (!user) return null;
  const initials = (user.first_name[0] ?? "") + (user.last_name?.[0] ?? "");

  return (
    <div className="space-y-4 p-3">
      <section className="flex items-center gap-4 rounded-2xl bg-bg p-4 shadow-sm">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand font-serif text-[24px] font-semibold uppercase text-white">{initials}</div>
        <div className="min-w-0">
          <div className="truncate text-title font-bold">{user.first_name} {user.last_name ?? ""}</div>
          {user.username && <div className="truncate text-small text-hint">@{user.username}</div>}
          <div className="text-small text-hint">{user.phone ?? T.noPhone}</div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-bold">{T.myOrders}{total > 0 ? ` (${total})` : ""}</h2>
          {total > 0 && <Link to="/orders" className="flex min-h-[44px] items-center text-link">{T.all}<ChevronRight size={18} /></Link>}
        </div>
        {orders.isPending ? <Skeleton className="h-20" />
          : recent.length === 0 ? (
            <div className="rounded-2xl bg-bg p-4 text-center text-hint shadow-sm">
              {texts.orders.empty}
              <Link to="/" className="mt-1 block min-h-[44px] pt-2.5 text-link">{texts.cart.toCatalog}</Link>
            </div>
          ) : recent.map((o) => (
            <Link key={o.id} to={`/orders/${o.id}`} className="block min-h-[44px] space-y-2 rounded-2xl bg-bg p-4 shadow-sm active:opacity-80">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold">{texts.orders.order} #{o.id}</span>
                <StatusBadge status={o.status} label={o.status_label} />
              </div>
              <div className="flex justify-between text-small text-hint">
                <span>{formatDay(o.created_at)} · {o.items_count} {texts.orders.count}</span>
                <span className="text-text">{formatMoney(o.total)}</span>
              </div>
            </Link>
          ))}
      </section>

      <form onSubmit={(e) => void handleSubmit((f) => save.mutate(f))(e)} className="space-y-4 rounded-2xl bg-bg p-4 shadow-sm">
        <h2 className="font-bold">{T.edit}</h2>
        <Field label={T.firstName} error={errors.first_name?.message}><input className={inputCls} {...register("first_name")} /></Field>
        <Field label={T.lastName} error={errors.last_name?.message}><input className={inputCls} {...register("last_name")} /></Field>
        <Field label={T.phone} error={errors.phone?.message}><input className={inputCls} type="tel" inputMode="tel" {...register("phone")} /></Field>
        <button type="submit" disabled={!isDirty || save.isPending} className="min-h-[48px] w-full rounded-xl bg-accent font-medium text-accent-text disabled:opacity-50">
          {save.isPending ? "..." : T.save}
        </button>
      </form>
    </div>
  );
}

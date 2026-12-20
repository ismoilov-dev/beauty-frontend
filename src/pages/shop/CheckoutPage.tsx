import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { texts } from "../../texts";
import { REGIONS } from "../../constants";
import { useCart } from "../../store/cart";
import { useSession } from "../../store/session";
import { useShopInfo } from "../../hooks/useShop";
import { createOrder } from "../../api/orders";
import { updateMe } from "../../api/auth";
import { ApiError } from "../../api/client";
import { PrimaryAction } from "../../telegram/MainButton";
import { getTg, haptic, supports, type TgContactEvent } from "../../telegram/webapp";
import { formatMoney, normalizePhone } from "../../lib/format";
import { Field, inputCls } from "../../components/Field";
import { toast } from "../../components/Toast";

const schema = z.object({
  customer_name: z.string().trim().min(2, texts.checkout.errName).max(128, texts.checkout.errName),
  phone: z.string().regex(/^\+998\d{9}$/, texts.checkout.errPhone),
  region: z.enum(REGIONS, { message: texts.checkout.errRegion }),
  address: z.string().trim().min(5, texts.checkout.errAddress).max(255, texts.checkout.errAddress),
  comment: z.string().max(500, texts.checkout.errComment).optional(),
});
type Form = z.infer<typeof schema>;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const user = useSession((s) => s.user);
  const lines = useCart((s) => s.lines);
  const shop = useShopInfo();
  const [backToCart, setBackToCart] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const { register, handleSubmit, setValue, setError, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      customer_name: [user?.first_name, user?.last_name].filter(Boolean).join(" "),
      phone: user?.phone ?? "+998",
      comment: "",
    },
  });

  useEffect(() => { if (lines.length === 0) navigate("/cart", { replace: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const mutation = useMutation({
    mutationFn: (f: Form) =>
      createOrder({
        items: lines.map((l) => ({ product_id: l.product_id, quantity: l.quantity })),
        customer_name: f.customer_name.trim(), phone: f.phone, region: f.region,
        address: f.address.trim(), comment: f.comment?.trim() ? f.comment.trim() : null,
      }),
    onSuccess: async (order, f) => {
      useCart.getState().clear();
      haptic.success();
      void qc.invalidateQueries({ queryKey: ["my-orders"] });
      if (!user?.phone) { try { useSession.getState().setUser(await updateMe({ phone: f.phone })); } catch { /* ignore */ } }
      navigate(`/orders/${order.id}`, { replace: true, state: { created: true } });
    },
    onError: (e) => {
      haptic.error();
      if (!(e instanceof ApiError)) { toast(texts.errors.unknown); return; }
      if (e.code === "product_unavailable" || e.code === "product_not_found") setBackToCart(true);
      if (e.code === "validation_error" && e.fields) {
        for (const [k, m] of Object.entries(e.fields)) setError(k as keyof Form, { message: m });
      }
      toast(e.message);
    },
  });

  const submit = handleSubmit(
    (f) => {
      const tg = getTg();
      if (tg && supports("6.9")) { try { tg.requestWriteAccess(); } catch { /* ignore */ } }
      mutation.mutate(f);
    },
    () => {
      haptic.error();
      formRef.current?.querySelector("[aria-invalid=true]")?.scrollIntoView({ behavior: "smooth", block: "center" });
    },
  );

  const sharePhone = () => {
    const tg = getTg();
    if (!tg) return;
    const onEv = (e: TgContactEvent) => {
      tg.offEvent("contactRequested", onEv);
      const ph = e.responseUnsafe?.contact?.phone_number;
      if (e.status === "sent" && ph) setValue("phone", normalizePhone(ph), { shouldValidate: true });
    };
    try { tg.onEvent("contactRequested", onEv); tg.requestContact(); } catch { /* qo'lda kiritiladi */ }
  };

  const total = lines.reduce((a, l) => a + l.price * l.quantity, 0) + (shop.data?.delivery_fee ?? 0);
  const count = lines.reduce((a, l) => a + l.quantity, 0);

  return (
    <form ref={formRef} onSubmit={(e) => void submit(e)} className="space-y-4 p-3">
      <div className="space-y-4 rounded-2xl bg-bg p-4 shadow-sm">
      <Field label={texts.checkout.name} error={errors.customer_name?.message}>
        <input className={inputCls} aria-invalid={!!errors.customer_name} {...register("customer_name")} />
      </Field>
      <Field label={texts.checkout.phone} error={errors.phone?.message}>
        <input className={inputCls} type="tel" inputMode="tel" aria-invalid={!!errors.phone} {...register("phone")} />
      </Field>
      {getTg() && supports("6.9") && (
        <button type="button" onClick={sharePhone} className="min-h-[44px] text-link">{texts.checkout.sharePhone}</button>
      )}
      <Field label={texts.checkout.region} error={errors.region?.message}>
        <select className={inputCls} defaultValue="" aria-invalid={!!errors.region} {...register("region")}>
          <option value="" disabled>{texts.common.select}</option>
          {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </Field>
      <Field label={texts.checkout.address} error={errors.address?.message}>
        <textarea className={inputCls} rows={2} placeholder={texts.checkout.addressPlaceholder} aria-invalid={!!errors.address} {...register("address")} />
      </Field>
      <Field label={texts.checkout.comment} error={errors.comment?.message}>
        <textarea className={inputCls} rows={2} {...register("comment")} />
      </Field>
      </div>
      <div className="space-y-1 rounded-2xl bg-bg p-4 text-small shadow-sm">
        <div className="flex justify-between"><span>{texts.checkout.count}</span><span>{count}</span></div>
        <div className="flex justify-between font-bold"><span>{texts.checkout.estimate}</span><span>{formatMoney(total)}</span></div>
      </div>
      {backToCart && <button type="button" onClick={() => navigate("/cart")} className="min-h-[44px] text-link">{texts.checkout.backToCart}</button>}
      <PrimaryAction text={texts.checkout.submit} loading={mutation.isPending} onClick={() => void submit()} />
    </form>
  );
}

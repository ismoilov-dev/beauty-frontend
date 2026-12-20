import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { texts } from "../../texts";
import { admin } from "../../api/admin";
import { ApiError } from "../../api/client";
import type { CategoryAdminOut } from "../../api/types";
import { useAdminCategories, useAdminSettings } from "../../hooks/useAdmin";
import { PrimaryAction } from "../../telegram/MainButton";
import { confirmDialog, haptic } from "../../telegram/webapp";
import { digitsToInt, formatCard, formatNumber } from "../../lib/format";
import { Field, inputCls } from "../../components/Field";
import { Switch } from "../../components/Switch";
import { BottomSheet } from "../../components/BottomSheet";
import { Skeleton } from "../../components/Skeleton";
import { ErrorState } from "../../components/ErrorState";
import { toast } from "../../components/Toast";

interface Vals { card_number: string; card_holder: string; delivery_fee: string; delivery_days_text: string; ordering_enabled: boolean }

export default function AdminSettingsPage() {
  const qc = useQueryClient();
  const settings = useAdminSettings();
  const cats = useAdminCategories();
  const { register, control, handleSubmit, reset, setError, watch, formState: { errors } } = useForm<Vals>();
  const [edit, setEdit] = useState<CategoryAdminOut | null>(null);
  const [editName, setEditName] = useState("");
  const [editActive, setEditActive] = useState(true);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    const s = settings.data;
    if (s) reset({ card_number: formatCard(s.card_number), card_holder: s.card_holder, delivery_fee: formatNumber(s.delivery_fee), delivery_days_text: s.delivery_days_text, ordering_enabled: s.ordering_enabled });
  }, [settings.data, reset]);

  const save = useMutation({
    mutationFn: (v: Vals) => admin.saveSettings({
      card_number: v.card_number.replace(/\s/g, ""), card_holder: v.card_holder.trim(),
      delivery_fee: digitsToInt(v.delivery_fee), delivery_days_text: v.delivery_days_text.trim(), ordering_enabled: v.ordering_enabled,
    }),
    onSuccess: (d) => { haptic.success(); toast(texts.common.saved); qc.setQueryData(["admin-settings"], d); void qc.invalidateQueries({ queryKey: ["shop-info"] }); },
    onError: (e) => {
      haptic.error();
      if (e instanceof ApiError && e.fields) for (const [k, m] of Object.entries(e.fields)) setError(k as keyof Vals, { message: m });
      toast(e.message);
    },
  });

  const refreshCats = () => { void qc.invalidateQueries({ queryKey: ["admin-categories"] }); void qc.invalidateQueries({ queryKey: ["categories"] }); };
  const addCat = useMutation({
    mutationFn: () => admin.createCategory({ name: newName.trim() }),
    onSuccess: () => { setNewName(""); refreshCats(); },
    onError: (e) => toast(e.message),
  });
  const updCat = useMutation({
    mutationFn: () => admin.updateCategory((edit as CategoryAdminOut).id, { name: editName.trim(), is_active: editActive, sort_order: (edit as CategoryAdminOut).sort_order }),
    onSuccess: () => { setEdit(null); toast(texts.common.saved); refreshCats(); },
    onError: (e) => toast(e.message),
  });
  const delCat = useMutation({
    mutationFn: () => admin.deleteCategory((edit as CategoryAdminOut).id),
    onSuccess: () => { setEdit(null); refreshCats(); },
    onError: (e) => toast(e.message),
  });

  if (settings.isPending) return <div className="space-y-3 p-3"><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12" /></div>;
  if (settings.isError) return <ErrorState onRetry={() => void settings.refetch()} />;

  const noCard = !watch("card_number") || !watch("card_holder");
  const submit = handleSubmit((v) => save.mutate(v));

  return (
    <div className="space-y-4 p-3">
      <form onSubmit={(e) => void submit(e)} className="space-y-4 rounded-2xl bg-bg p-4 shadow-sm">
        <h2 className="font-bold">{texts.admin.paymentDelivery}</h2>
        {noCard && <div className="rounded-xl bg-bg-2 px-3 py-2 text-small text-danger">{texts.admin.cardMissing}</div>}
        <Controller control={control} name="card_number" rules={{ validate: (v) => !v || v.replace(/\s/g, "").length === 16 || texts.admin.errCard }}
          render={({ field }) => (
            <Field label={texts.admin.cardNumber} error={errors.card_number?.message}>
              <input className={inputCls} inputMode="numeric" value={field.value ?? ""} placeholder="8600 1234 5678 9012" onChange={(e) => field.onChange(formatCard(e.target.value))} />
            </Field>
          )} />
        <Field label={texts.admin.cardHolder} error={errors.card_holder?.message}>
          <input className={inputCls} {...register("card_holder", { maxLength: { value: 64, message: texts.admin.errLong } })} />
        </Field>
        <Controller control={control} name="delivery_fee" rules={{ validate: (v) => digitsToInt(v ?? "") <= 10_000_000 || texts.admin.errFee }}
          render={({ field }) => (
            <Field label={texts.admin.deliveryFee} error={errors.delivery_fee?.message}>
              <input className={inputCls} inputMode="numeric" value={field.value ?? ""} onChange={(e) => { const n = digitsToInt(e.target.value); field.onChange(n ? formatNumber(n) : ""); }} />
            </Field>
          )} />
        <Field label={texts.admin.deliveryDays} error={errors.delivery_days_text?.message}>
          <input className={inputCls} placeholder="10–20 kun" {...register("delivery_days_text", { maxLength: { value: 64, message: texts.admin.errLong } })} />
        </Field>
        <Controller control={control} name="ordering_enabled" render={({ field }) => (
          <div className="flex items-center justify-between"><span>{texts.admin.orderingEnabled}</span><Switch checked={!!field.value} onChange={field.onChange} /></div>
        )} />
      </form>

      <section className="space-y-2 rounded-2xl bg-bg p-4 shadow-sm">
        <h2 className="font-bold">{texts.admin.categories}</h2>
        {cats.isPending ? <Skeleton className="h-12" /> : cats.isError ? <ErrorState onRetry={() => void cats.refetch()} /> : (
          <div className="divide-y divide-hint/10">
            {cats.data.map((c) => (
              <button key={c.id} type="button" className="flex min-h-[52px] w-full items-center justify-between gap-2 text-left"
                onClick={() => { setEdit(c); setEditName(c.name); setEditActive(c.is_active); }}>
                <span>{c.name}{!c.is_active && <span className="ml-2 rounded-md bg-bg-2 px-2 py-0.5 text-small text-hint">{texts.admin.hiddenBadge}</span>}</span>
                <span className="text-small text-hint">{c.products_count} {texts.admin.productsCount}</span>
              </button>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <input className={inputCls} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={texts.admin.categoryPlaceholder} />
          <button type="button" disabled={!newName.trim() || addCat.isPending} onClick={() => addCat.mutate()} className="h-11 shrink-0 rounded-xl bg-accent px-4 text-accent-text disabled:opacity-50">{texts.common.add}</button>
        </div>
      </section>

      <BottomSheet open={!!edit} onClose={() => setEdit(null)}>
        <Field label={texts.admin.categoryName}><input className={inputCls} value={editName} onChange={(e) => setEditName(e.target.value)} /></Field>
        <div className="flex items-center justify-between"><span>{texts.admin.active}</span><Switch checked={editActive} onChange={setEditActive} /></div>
        <button type="button" disabled={!editName.trim() || updCat.isPending} onClick={() => updCat.mutate()} className="h-12 w-full rounded-xl bg-accent text-accent-text disabled:opacity-50">{texts.common.save}</button>
        <button type="button" onClick={async () => { if (await confirmDialog(texts.admin.deleteConfirm)) delCat.mutate(); }} className="min-h-[44px] w-full text-danger">{texts.common.delete}</button>
      </BottomSheet>

      <PrimaryAction text={texts.common.save} loading={save.isPending} onClick={() => void submit()} />
    </div>
  );
}

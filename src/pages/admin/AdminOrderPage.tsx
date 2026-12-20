import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { texts } from "../../texts";
import { adminActionLabel } from "../../constants";
import { admin } from "../../api/admin";
import { ApiError } from "../../api/client";
import type { OrderAdminOut, OrderStatus } from "../../api/types";
import { useAdminOrder } from "../../hooks/useAdmin";
import { PrimaryAction } from "../../telegram/MainButton";
import { confirmDialog, getTg, haptic } from "../../telegram/webapp";
import { StatusBadge } from "../../components/StatusBadge";
import { HistoryBlock, OrderItemsBlock } from "../../components/OrderParts";
import { BottomSheet } from "../../components/BottomSheet";
import { Skeleton } from "../../components/Skeleton";
import { ErrorState } from "../../components/ErrorState";
import { inputCls } from "../../components/Field";
import { toast } from "../../components/Toast";

export default function AdminOrderPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: o, isPending, isError, refetch } = useAdminOrder(id);
  const [receipt, setReceipt] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [settingsErr, setSettingsErr] = useState(false);

  useEffect(() => { if (o) setNote(o.admin_note ?? ""); }, [o?.admin_note]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!o?.has_receipt) return;
    let url: string | null = null;
    let dead = false;
    admin.getReceiptBlobUrl(id).then((u) => { if (dead) URL.revokeObjectURL(u); else { url = u; setReceipt(u); } }).catch(() => undefined);
    return () => { dead = true; if (url) URL.revokeObjectURL(url); };
  }, [id, o?.has_receipt, o?.updated_at]);

  const done = (d: OrderAdminOut) => {
    qc.setQueryData(["admin-order", id], d);
    void qc.invalidateQueries({ queryKey: ["admin-orders"] });
    void qc.invalidateQueries({ queryKey: ["admin-stats"] });
  };
  const change = useMutation({
    mutationFn: (v: { status: OrderStatus; note?: string }) => admin.changeStatus(id, { status: v.status, note: v.note || null }),
    onSuccess: (d) => { haptic.success(); setSheet(false); done(d); },
    onError: (e) => { haptic.error(); if (e instanceof ApiError && e.code === "settings_incomplete") setSettingsErr(true); toast(e.message); },
  });
  const saveNote = useMutation({
    mutationFn: () => admin.setNote(id, note),
    onSuccess: (d) => { toast(texts.common.saved); done(d); },
    onError: (e) => toast(e.message),
  });

  if (isPending) return <div className="space-y-3 p-3"><Skeleton className="h-8 w-1/2" /><Skeleton className="h-32" /><Skeleton className="h-32" /></div>;
  if (isError) return <ErrorState onRetry={() => void refetch()} />;

  const go = async (to: OrderStatus) => {
    const label = adminActionLabel(o.status, to);
    if (await confirmDialog(`${texts.admin.changeStatus} «${label}» ${texts.admin.changeStatusTo}`)) change.mutate({ status: to });
  };
  const nonCancel = o.allowed_next.filter((s) => s !== "cancelled");
  const main = nonCancel[0];
  const rest = nonCancel.slice(1);
  const canCancel = o.allowed_next.includes("cancelled");

  return (
    <div className="space-y-4 p-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-serif text-[26px] font-bold">{texts.orders.order} #{o.id}</h1>
        <StatusBadge status={o.status} label={o.status_label} large />
      </div>

      <section className="space-y-1 rounded-2xl bg-bg p-4 shadow-sm">
        <h2 className="font-bold">{texts.admin.customer}</h2>
        <div>{o.customer_name}</div>
        <a href={`tel:${o.phone}`} className="block min-h-[44px] leading-[44px] text-link">{o.phone}</a>
        {o.user.username && (
          <button type="button" className="block min-h-[44px] text-link" onClick={() => { try { getTg()?.openTelegramLink(`https://t.me/${o.user.username}`); } catch { /* ignore */ } }}>@{o.user.username}</button>
        )}
        <div>{o.region}, {o.address}</div>
        {o.comment && <div className="text-small text-hint">{o.comment}</div>}
      </section>

      <OrderItemsBlock o={o} />

      {o.has_receipt && (
        <section className="space-y-2 rounded-2xl bg-bg p-4 shadow-sm">
          <h2 className="font-bold">{texts.admin.receipt}</h2>
          {receipt ? <button type="button" onClick={() => setFull(true)} className="block"><img src={receipt} alt="" className="max-h-64 rounded-xl" /></button> : <Skeleton className="h-40" />}
        </section>
      )}
      {full && receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black" onClick={() => setFull(false)}>
          <img src={receipt} alt="" className="max-h-full max-w-full object-contain" />
        </div>
      )}

      {o.allowed_next.length > 0 && (
        <section className="space-y-2">
          {rest.map((s) => (
            <button key={s} type="button" onClick={() => void go(s)} className="h-12 w-full rounded-xl border border-hint">{adminActionLabel(o.status, s)}</button>
          ))}
          {settingsErr && <button type="button" onClick={() => navigate("/admin/settings")} className="min-h-[44px] text-link">{texts.admin.toSettings}</button>}
          {canCancel && <button type="button" onClick={() => setSheet(true)} className="min-h-[44px] text-danger">{texts.common.cancel}</button>}
        </section>
      )}

      <section className="space-y-2 rounded-2xl bg-bg p-4 shadow-sm">
        <h2 className="font-bold">{texts.admin.note}</h2>
        <textarea className={inputCls} rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        <button type="button" onClick={() => saveNote.mutate()} disabled={saveNote.isPending} className="h-11 rounded-xl border border-hint px-4">{texts.common.save}</button>
      </section>

      <HistoryBlock o={o} />

      <BottomSheet open={sheet} onClose={() => setSheet(false)}>
        <label className="block text-small text-hint">{texts.admin.reasonOptional}</label>
        <textarea className={inputCls} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
        <button type="button" disabled={change.isPending} onClick={() => change.mutate({ status: "cancelled", note: reason.trim() })} className="h-12 w-full rounded-xl bg-danger text-white">{texts.common.cancel}</button>
      </BottomSheet>

      {main && <PrimaryAction text={adminActionLabel(o.status, main)} loading={change.isPending} onClick={() => void go(main)} />}
    </div>
  );
}

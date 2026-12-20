import { useRef } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { texts } from "../../texts";
import { useOrder, useShopInfo } from "../../hooks/useShop";
import { cancelOrder, uploadReceipt } from "../../api/orders";
import { ApiError } from "../../api/client";
import { PrimaryAction } from "../../telegram/MainButton";
import { confirmDialog, haptic } from "../../telegram/webapp";
import { compressForUpload, ImageTooBigError } from "../../lib/image";
import { formatMoney } from "../../lib/format";
import { StatusBadge } from "../../components/StatusBadge";
import { DeliveryBlock, HistoryBlock, OrderItemsBlock } from "../../components/OrderParts";
import { Skeleton } from "../../components/Skeleton";
import { ErrorState } from "../../components/ErrorState";
import { toast } from "../../components/Toast";
import type { OrderOut } from "../../api/types";

export default function OrderPage() {
  const id = Number(useParams().id);
  const created = (useLocation().state as { created?: boolean } | null)?.created;
  const qc = useQueryClient();
  const { data: o, isPending, isError, refetch } = useOrder(id);
  const shop = useShopInfo();
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = (d: OrderOut) => { qc.setQueryData(["order", id], d); void qc.invalidateQueries({ queryKey: ["my-orders"] }); };
  const onErr = (e: unknown) => { haptic.error(); toast(e instanceof Error ? e.message : texts.errors.unknown); };

  const upload = useMutation({
    mutationFn: async (file: File) => uploadReceipt(id, await compressForUpload(file, { maxSize: 2000, type: "image/jpeg" })),
    onSuccess: (d) => { haptic.success(); toast(texts.order.receiptSent); refresh(d); },
    onError: (e) => onErr(e instanceof ImageTooBigError || e instanceof ApiError ? e : new Error(texts.errors.unknown)),
  });
  const cancel = useMutation({ mutationFn: () => cancelOrder(id), onSuccess: refresh, onError: onErr });

  if (isPending) return <div className="space-y-3 p-3"><Skeleton className="h-8 w-1/2" /><Skeleton className="h-32" /><Skeleton className="h-32" /></div>;
  if (isError) return <ErrorState onRetry={() => void refetch()} />;

  const last = o.logs[o.logs.length - 1];
  const rejected = o.status === "awaiting_payment" && last?.from_status === "payment_review" && last.to_status === "awaiting_payment";
  const canCancel = o.status === "new" || o.status === "awaiting_payment";
  const askCancel = async () => { if (await confirmDialog(texts.order.cancelConfirm)) cancel.mutate(); };
  const copyCard = async () => {
    if (!o.payment) return;
    try { await navigator.clipboard.writeText(o.payment.card_number.replace(/\s/g, "")); toast(texts.common.copied); } catch { /* ignore */ }
  };

  const block = (() => {
    switch (o.status) {
      case "new": return <p>{texts.order.blockNew}</p>;
      case "awaiting_payment": return (
        <div className="space-y-2">
          {rejected && <div className="rounded-lg bg-danger/10 px-3 py-2 text-small text-danger">{texts.order.receiptRejected}</div>}
          {o.payment && (
            <>
              <p>{formatMoney(o.payment.amount)} {texts.order.payTransfer}</p>
              <div className="text-title font-bold tracking-wide">{o.payment.card_number}</div>
              <div className="text-small text-hint">{o.payment.card_holder}</div>
              <button type="button" onClick={() => void copyCard()} className="h-11 rounded-xl bg-bg px-4 text-link">{texts.order.copy}</button>
            </>
          )}
          <p className="text-small text-hint">{texts.order.payAfter}</p>
        </div>
      );
      case "payment_review": return <p>{texts.order.blockReview}</p>;
      case "paid": return <p>{texts.order.blockPaid}</p>;
      case "purchased": return <p>{texts.order.blockPurchased}</p>;
      case "shipped": return <p>{texts.order.blockShipped} {shop.data?.delivery_days_text}.</p>;
      case "arrived": return <p>{texts.order.blockArrived}</p>;
      case "delivered": return <p>{texts.order.blockDelivered}</p>;
      case "cancelled": return <div><p>{texts.order.blockCancelled}</p>{o.cancel_reason && <p className="text-small text-hint">{texts.order.reason} {o.cancel_reason}</p>}</div>;
    }
  })();

  return (
    <div className="space-y-4 p-3">
      {created && <div className="rounded-xl bg-[#DFF5E1] px-3 py-2 text-small text-[#1F4D2B]">{texts.checkout.success}</div>}
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-serif text-[26px] font-bold">{texts.orders.order} #{o.id}</h1>
        <StatusBadge status={o.status} label={o.status_label} large />
      </div>
      <div className="rounded-2xl bg-bg p-4 shadow-sm">{block}</div>
      {canCancel && (
        <button type="button" onClick={() => void askCancel()} className="min-h-[44px] text-danger">{texts.order.cancel}</button>
      )}
      <OrderItemsBlock o={o} />
      <DeliveryBlock o={o} />
      <HistoryBlock o={o} />
      <input
        ref={fileRef} type="file" accept="image/*" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload.mutate(f); }}
      />
      {o.status === "awaiting_payment" && (
        <PrimaryAction text={texts.order.uploadReceipt} loading={upload.isPending} onClick={() => fileRef.current?.click()} />
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Camera, AlertCircle, X } from "lucide-react";
import { texts } from "../../texts";
import { admin } from "../../api/admin";
import { ApiError } from "../../api/client";
import type { Availability, ProductIn, ProductPatch, UploadedImage } from "../../api/types";
import { useAdminCategories, useAdminProduct } from "../../hooks/useAdmin";
import { PrimaryAction } from "../../telegram/MainButton";
import { confirmDialog, haptic } from "../../telegram/webapp";
import { compressForUpload } from "../../lib/image";
import { digitsToInt, formatNumber } from "../../lib/format";
import { LIMITS } from "../../constants";
import { Field, inputCls } from "../../components/Field";
import { Switch } from "../../components/Switch";
import { Skeleton } from "../../components/Skeleton";
import { ErrorState } from "../../components/ErrorState";
import { toast } from "../../components/Toast";

interface Img { key: string; status: "uploading" | "done" | "error"; preview: string; url?: string; data?: UploadedImage; file?: File }
interface Vals {
  name: string; brand: string; category_id: string; volume: string; price: string; old_price: string;
  availability: Availability; description: string; is_visible: boolean;
}
const DRAFT = "kaun-product-draft";
const EMPTY: Vals = { name: "", brand: "", category_id: "", volume: "", price: "", old_price: "", availability: "in_stock", description: "", is_visible: true };

interface Draft { vals: Vals; images: { key: string; url: string; data: UploadedImage }[] }
function loadDraft(): Draft | null {
  try { const r = localStorage.getItem(DRAFT); return r ? (JSON.parse(r) as Draft) : null; } catch { return null; }
}

export default function ProductFormPage() {
  const params = useParams();
  const editId = params.id ? Number(params.id) : null;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const cats = useAdminCategories();
  const existing = useAdminProduct(editId);
  const fileRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<Img[]>([]);
  const [restored, setRestored] = useState(false);
  const [imgError, setImgError] = useState(false);
  const loaded = useRef(false);

  const { register, control, handleSubmit, reset, watch, setError, formState: { errors, dirtyFields } } = useForm<Vals>({ defaultValues: EMPTY });

  // yuklash: tahrirlashda mavjud mahsulot, yangida qoralama
  useEffect(() => {
    if (loaded.current) return;
    if (editId !== null) {
      const p = existing.data;
      if (!p) return;
      loaded.current = true;
      reset({
        name: p.name, brand: p.brand ?? "", category_id: String(p.category_id), volume: p.volume ?? "",
        price: formatNumber(p.price), old_price: p.old_price != null ? formatNumber(p.old_price) : "",
        availability: p.availability, description: p.description, is_visible: p.is_visible,
      });
      setImages(p.images.map((im) => ({ key: im.file_id, status: "done", preview: im.url, url: im.url, data: { file_id: im.file_id, file_unique_id: im.file_id, width: im.width, height: im.height } })));
    } else {
      loaded.current = true;
      const d = loadDraft();
      if (d) {
        reset(d.vals);
        setImages(d.images.map((i) => ({ key: i.key, status: "done", preview: i.url, url: i.url, data: i.data })));
        setRestored(true);
      }
    }
  }, [editId, existing.data, reset]);

  // qoralamani saqlash (faqat yangi mahsulot)
  const values = watch();
  useEffect(() => {
    if (editId !== null || !loaded.current) return;
    const done = images.filter((i) => i.status === "done" && i.data).map((i) => ({ key: i.key, url: i.url ?? i.preview, data: i.data as UploadedImage }));
    try { localStorage.setItem(DRAFT, JSON.stringify({ vals: values, images: done } satisfies Draft)); } catch { /* ignore */ }
  }, [values, images, editId]);

  const upload = async (img: Img) => {
    if (!img.file) return;
    setImages((l) => l.map((i) => (i.key === img.key ? { ...i, status: "uploading" } : i)));
    try {
      const small = await compressForUpload(img.file, { maxSize: 1080, type: "image/jpeg" });
      const r = await admin.uploadImage(small);
      setImages((l) => l.map((i) => (i.key === img.key ? { ...i, status: "done", url: r.url, data: { file_id: r.file_id, file_unique_id: r.file_unique_id, width: r.width, height: r.height } } : i)));
    } catch (e) {
      setImages((l) => l.map((i) => (i.key === img.key ? { ...i, status: "error" } : i)));
      toast(e instanceof Error ? e.message : texts.errors.unknown);
    }
  };

  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    const room = LIMITS.maxImages - images.length;
    const picked = Array.from(files).slice(0, room);
    const fresh: Img[] = picked.map((f, n) => ({ key: `${Date.now()}-${n}`, status: "uploading", preview: URL.createObjectURL(f), file: f }));
    setImages((l) => [...l, ...fresh]);
    setImgError(false);
    for (const img of fresh) await upload(img); // ketma-ket
  };

  const makeMain = (key: string) => setImages((l) => { const x = l.find((i) => i.key === key); return x ? [x, ...l.filter((i) => i !== x)] : l; });
  const removeImg = (key: string) => setImages((l) => l.filter((i) => i.key !== key));
  const uploading = images.some((i) => i.status === "uploading");

  const save = useMutation({
    mutationFn: async (v: Vals) => {
      const imgs = images.filter((i) => i.status === "done" && i.data).map((i) => i.data as UploadedImage);
      const price = digitsToInt(v.price);
      const old = v.old_price ? digitsToInt(v.old_price) : null;
      const full = {
        category_id: Number(v.category_id), name: v.name.trim(), brand: v.brand.trim() || null, volume: v.volume.trim() || null,
        description: v.description, price, old_price: old, availability: v.availability, is_visible: v.is_visible,
      };
      if (editId === null) return admin.createProduct({ ...full, images: imgs } satisfies ProductIn);
      const patch: Record<string, unknown> = {};
      for (const k of Object.keys(dirtyFields) as (keyof Vals)[]) {
        if (k in full) patch[k] = (full as Record<string, unknown>)[k];
      }
      const origIds = (existing.data?.images ?? []).map((i) => i.file_id).join(",");
      if (origIds !== imgs.map((i) => i.file_id).join(",")) patch.images = imgs;
      return admin.updateProduct(editId, patch as ProductPatch);
    },
    onSuccess: () => {
      haptic.success();
      toast(texts.common.saved);
      localStorage.removeItem(DRAFT);
      void qc.invalidateQueries({ queryKey: ["admin-products"] });
      void qc.invalidateQueries({ queryKey: ["products"] });
      void qc.invalidateQueries({ queryKey: ["admin-product"] });
      navigate("/admin/products", { replace: true });
    },
    onError: (e) => {
      haptic.error();
      if (e instanceof ApiError && e.fields) for (const [k, m] of Object.entries(e.fields)) setError(k as keyof Vals, { message: m });
      toast(e.message);
    },
  });

  const submit = handleSubmit((v) => {
    if (!images.some((i) => i.status === "done")) { setImgError(true); haptic.error(); return; }
    save.mutate(v);
  });

  const del = useMutation({
    mutationFn: () => admin.deleteProduct(editId as number),
    onSuccess: (r) => {
      toast(r.hidden ? texts.admin.hiddenInsteadOfDeleted : texts.admin.deleted);
      void qc.invalidateQueries({ queryKey: ["admin-products"] });
      void qc.invalidateQueries({ queryKey: ["products"] });
      navigate("/admin/products", { replace: true });
    },
    onError: (e) => toast(e.message),
  });
  const askDelete = async () => { if (await confirmDialog(texts.admin.deleteConfirm)) del.mutate(); };

  if (editId !== null && existing.isPending) return <div className="space-y-3 p-3"><Skeleton className="h-24" /><Skeleton className="h-12" /><Skeleton className="h-12" /></div>;
  if (editId !== null && existing.isError) return <ErrorState onRetry={() => void existing.refetch()} />;

  const money = (name: "price" | "old_price", label: string, err?: string) => (
    <Controller control={control} name={name}
      rules={name === "price" ? { validate: (v) => digitsToInt(v) > 0 || texts.admin.required } : {
        validate: (v, f) => !v || digitsToInt(v) > digitsToInt(f.price) || texts.admin.oldPriceError }}
      render={({ field }) => (
        <Field label={label} error={err}>
          <input className={inputCls} inputMode="numeric" value={field.value} aria-invalid={!!err}
            onChange={(e) => { const n = digitsToInt(e.target.value); field.onChange(n ? formatNumber(n) : ""); }} />
        </Field>
      )} />
  );

  return (
    <form onSubmit={(e) => void submit(e)} className="m-3 space-y-4 rounded-2xl bg-bg p-4 shadow-sm">
      {restored && (
        <div className="flex items-center justify-between rounded-xl bg-bg-2 px-3 py-2 text-small">
          <span>{texts.admin.draftRestored}</span>
          <button type="button" className="min-h-[44px] pl-3 text-link" onClick={() => { localStorage.removeItem(DRAFT); reset(EMPTY); setImages([]); setRestored(false); }}>{texts.admin.clear}</button>
        </div>
      )}
      <section>
        <div className="flex flex-wrap gap-2">
          {images.map((im, n) => (
            <div key={im.key} className="relative h-[88px] w-[88px]">
              <button type="button" onClick={() => (im.status === "error" ? void upload(im) : n > 0 && makeMain(im.key))}
                className="h-full w-full overflow-hidden rounded-xl bg-bg-2">
                <img src={im.url ?? im.preview} alt="" className={`h-full w-full object-cover ${im.status === "uploading" ? "opacity-40" : ""}`} />
              </button>
              {im.status === "uploading" && <div className="absolute inset-0 m-auto h-6 w-6 animate-spin rounded-full border-2 border-hint border-t-accent" />}
              {im.status === "error" && <AlertCircle className="absolute inset-0 m-auto text-danger" />}
              <button type="button" onClick={() => removeImg(im.key)} className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-text text-bg" aria-label="×"><X size={14} /></button>
              <div className="absolute inset-x-0 bottom-0 rounded-b-xl bg-black/50 text-center text-[11px] text-white">{n === 0 ? texts.admin.mainPhoto : texts.admin.makeMain}</div>
            </div>
          ))}
          {images.length < LIMITS.maxImages && (
            <button type="button" onClick={() => fileRef.current?.click()} className="flex h-[88px] w-[88px] flex-col items-center justify-center gap-1 rounded-xl bg-bg-2 text-small text-hint">
              <Camera size={22} />{texts.admin.addPhoto}
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { const f = e.target.files; void onFiles(f).then(() => { e.target.value = ""; }); }} />
        {imgError && <div className="mt-1 text-small text-danger">{texts.admin.needPhoto}</div>}
      </section>

      <Field label={texts.admin.productName} error={errors.name?.message}>
        <input className={inputCls} {...register("name", { required: texts.admin.required, maxLength: { value: 200, message: texts.admin.errLong } })} />
      </Field>
      <Field label={texts.admin.brand} error={errors.brand?.message}>
        <input className={inputCls} placeholder="COSRX" {...register("brand", { maxLength: { value: 100, message: texts.admin.errLong } })} />
      </Field>
      <Field label={texts.admin.category} error={errors.category_id?.message}>
        <select className={inputCls} {...register("category_id", { required: texts.admin.required })}>
          <option value="" disabled>{texts.common.select}</option>
          {(cats.data ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      {cats.data?.length === 0 && <Link to="/admin/settings" className="block min-h-[44px] text-link">{texts.admin.addCategoryFirst}</Link>}
      <Field label={texts.admin.volume} error={errors.volume?.message}>
        <input className={inputCls} placeholder="50 ml" {...register("volume", { maxLength: { value: 32, message: texts.admin.errLong } })} />
      </Field>
      {money("price", texts.admin.price, errors.price?.message)}
      {money("old_price", texts.admin.oldPrice, errors.old_price?.message)}
      <Controller control={control} name="availability" render={({ field }) => (
        <div>
          <span className="mb-1 block text-small text-hint">{texts.admin.availability}</span>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-bg-2 p-1">
            {([["in_stock", texts.product.inStock], ["on_order", texts.catalog.onOrder], ["out_of_stock", texts.product.outOfStock]] as const).map(([v, l]) => (
              <button key={v} type="button" onClick={() => field.onChange(v)} className={`min-h-[44px] rounded-lg text-small ${field.value === v ? "bg-accent text-accent-text" : ""}`}>{l}</button>
            ))}
          </div>
        </div>
      )} />
      <Field label={texts.admin.description} error={errors.description?.message}>
        <textarea className={inputCls} rows={5} {...register("description", { maxLength: { value: 3000, message: texts.admin.errLong } })} />
      </Field>
      <Controller control={control} name="is_visible" render={({ field }) => (
        <div className="flex items-center justify-between"><span>{texts.admin.showInCatalog}</span><Switch checked={field.value} onChange={field.onChange} /></div>
      )} />
      {editId !== null && (
        <button type="button" onClick={() => void askDelete()} className="min-h-[44px] text-danger">{texts.admin.deleteProduct}</button>
      )}
      <PrimaryAction text={uploading ? texts.admin.photosUploading : texts.common.save} disabled={uploading} loading={save.isPending} onClick={() => void submit()} />
    </form>
  );
}

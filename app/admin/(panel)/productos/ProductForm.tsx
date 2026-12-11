"use client";

import { ReactNode, useActionState, useState } from "react";
import type { AdminProduct } from "@/lib/admin/products";
import type { GalleryImage } from "@/types/product";
import ImageManager from "./ImageManager";
import PdfUpload from "./PdfUpload";
import { ProductFormState, saveProduct } from "./actions";

const INPUT = "w-full border rounded-md p-2";

/** "El cielo de los peces" → "el-cielo-de-los-peces" */
const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** ISO → valor para <input type="datetime-local"> en hora de Colombia (UTC-5). */
const toBogotaInput = (iso: string | null) =>
  iso ? new Date(new Date(iso).getTime() - 5 * 3600 * 1000).toISOString().slice(0, 16) : "";

export default function ProductForm({
  product,
  initialImages = [],
  pdfPreviewUrl = null,
}: {
  product?: AdminProduct;
  initialImages?: GalleryImage[];
  pdfPreviewUrl?: string | null;
}) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(
    saveProduct.bind(null, product?.id ?? null),
    {}
  );
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!product);
  const [uploading, setUploading] = useState(false);
  const [pdfUploading, setPdfUploading] = useState(false);
  const [hasPdf, setHasPdf] = useState(!!product?.download_file);
  const busy = uploading || pdfUploading;

  return (
    <form action={action} className="space-y-6">
      <Section title="Información">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Título *">
            <input
              name="title"
              required
              defaultValue={product?.title}
              onChange={(e) => !slugTouched && setSlug(slugify(e.target.value))}
              className={INPUT}
            />
          </Field>
          <Field label="Dirección en la tienda *" hint={`/productos/${slug || "..."}`}>
            <input
              name="slug"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              className={INPUT}
            />
          </Field>
          <Field label="Categoría">
            <select name="category" defaultValue={product?.category ?? "libro"} className={INPUT}>
              <option value="libro">Libro</option>
              <option value="producto">Otro producto</option>
            </select>
          </Field>
          <Field label="Autor/a (opcional)">
            <input name="author" defaultValue={product?.author ?? ""} className={INPUT} />
          </Field>
          <Field label="Descripción" className="md:col-span-2">
            <textarea name="description" rows={5} defaultValue={product?.description} className={INPUT} />
          </Field>
        </div>
      </Section>

      <Section title="Libro digital gratuito (PDF)">
        <PdfUpload
          initialPath={product?.download_file ?? null}
          previewUrl={pdfPreviewUrl}
          onChange={(path) => setHasPdf(path !== null)}
          onUploadingChange={setPdfUploading}
        />
      </Section>

      {hasPdf ? (
        <Section title="Precio y promoción">
          <p className="text-sm text-gray-600">Gratis: los libros digitales se descargan sin costo.</p>
        </Section>
      ) : (
      <Section title="Precio y promoción">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Precio (COP) *">
            <input name="price" inputMode="numeric" required defaultValue={product?.price} className={INPUT} />
          </Field>
          <Field label="Precio de oferta (opcional)" hint="Vacío = sin promoción">
            <input name="salePrice" inputMode="numeric" defaultValue={product?.sale_price ?? ""} className={INPUT} />
          </Field>
          <Field label="Texto sobre el precio (opcional)">
            <input name="priceLabel" placeholder="Precio:" defaultValue={product?.price_label ?? ""} className={INPUT} />
          </Field>
          <Field label="Promoción desde (opcional)" hint="Hora de Colombia">
            <input name="saleStartsAt" type="datetime-local" defaultValue={toBogotaInput(product?.sale_starts_at ?? null)} className={INPUT} />
          </Field>
          <Field label="Promoción hasta (opcional)" hint="Vacío = sin fecha de fin">
            <input name="saleEndsAt" type="datetime-local" defaultValue={toBogotaInput(product?.sale_ends_at ?? null)} className={INPUT} />
          </Field>
        </div>
      </Section>
      )}

      <Section title="Imágenes">
        <ImageManager initial={initialImages} onUploadingChange={setUploading} />
      </Section>

      <Section title="Visibilidad">
        <div className="flex flex-wrap items-end gap-6">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" defaultChecked={product?.active ?? true} />
            Visible y a la venta
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} />
            Destacado en el inicio
          </label>
          <Field label="Orden en el catálogo" hint="Menor = primero">
            <input name="sortOrder" type="number" defaultValue={product?.sort_order ?? 0} className={`${INPUT} w-28`} />
          </Field>
        </div>
      </Section>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={pending || busy}
        className="bg-black text-white px-6 py-2.5 rounded-md font-semibold hover:bg-gray-900 disabled:opacity-50"
      >
        {pending ? "Guardando..." : busy ? "Esperando archivos..." : "Guardar producto"}
      </button>
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="bg-white border rounded-lg p-5">
      <h2 className="font-semibold mb-4">{title}</h2>
      {children}
    </section>
  );
}

function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block text-sm ${className ?? ""}`}>
      <span className="block font-medium mb-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-gray-500 mt-1">{hint}</span>}
    </label>
  );
}

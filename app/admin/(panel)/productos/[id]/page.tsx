import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminProduct, productImages } from "@/lib/admin/products";
import { requireAdmin } from "@/lib/admin/session";
import { DIGITAL_FILES_BUCKET } from "@/lib/downloads";
import { supabaseServer } from "@/lib/supabaseServer";
import ProductForm from "../ProductForm";
import DeleteProductButton from "./DeleteProductButton";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const product = UUID_RE.test(id) ? await getAdminProduct(id) : null;
  if (!product) notFound();

  // Enlace temporal (10 min) para revisar el PDF desde el panel.
  const pdfPreviewUrl = product.download_file
    ? (await supabaseServer.storage.from(DIGITAL_FILES_BUCKET).createSignedUrl(product.download_file, 600)).data?.signedUrl ?? null
    : null;

  return (
    <div>
      <Link href="/admin/productos" className="text-sm text-gray-500 hover:underline">← Productos</Link>
      <div className="flex flex-wrap items-center justify-between gap-4 mt-2 mb-6">
        <h1 className="text-2xl font-semibold">{product.title}</h1>
        {product.active && (
          <Link href={`/productos/${product.slug}`} target="_blank" className="text-sm underline">
            Ver en la tienda ↗
          </Link>
        )}
      </div>

      <ProductForm product={product} initialImages={productImages(product)} pdfPreviewUrl={pdfPreviewUrl} />

      <section className="mt-10 border border-red-200 rounded-lg p-5 bg-white">
        <h2 className="font-semibold text-red-700 mb-1">Borrar producto</h2>
        <p className="text-sm text-gray-600 mb-3">
          Se elimina del catálogo de forma permanente. Los pedidos anteriores no se modifican.
          Si solo quieres dejar de venderlo, desmarca &quot;Visible y a la venta&quot;.
        </p>
        <DeleteProductButton productId={product.id} title={product.title} />
      </section>
    </div>
  );
}

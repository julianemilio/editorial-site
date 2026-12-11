import Link from "next/link";
import { getAdminProducts } from "@/lib/admin/products";
import { requireAdmin } from "@/lib/admin/session";
import { formatCOP, formatDateTime } from "@/lib/format";
import { isSaleActive } from "@/lib/products";
import { setProductActive } from "./actions";

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = await getAdminProducts();

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-semibold">Productos</h1>
        <Link href="/admin/productos/nuevo" className="bg-black text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-gray-900">
          + Nuevo producto
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="bg-white border rounded-lg p-8 text-center text-gray-500">Todavía no hay productos.</p>
      ) : (
        <div className="bg-white border rounded-lg divide-y">
          {products.map((p) => {
            const saleActive = isSaleActive(p);
            return (
              <div key={p.id} className="flex flex-wrap items-center gap-4 p-4">
                <img src={p.cover_image} alt="" className="w-14 h-20 object-cover rounded border" />
                <div className="flex-1 min-w-48">
                  <Link href={`/admin/productos/${p.id}`} className="font-medium hover:underline">{p.title}</Link>
                  <p className="text-sm text-gray-500">
                    {p.category === "libro" ? "Libro" : "Otro producto"}
                    {p.author && ` · ${p.author}`}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {!p.active && <Tag className="bg-gray-200 text-gray-700">Oculto</Tag>}
                    {p.featured && <Tag className="bg-blue-100 text-blue-800">Destacado</Tag>}
                    {p.download_file && <Tag className="bg-purple-100 text-purple-800">PDF gratuito</Tag>}
                    {p.sale_price !== null && (
                      <Tag className={saleActive ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}>
                        {saleActive
                          ? `En promoción${p.sale_ends_at ? ` hasta ${formatDateTime(p.sale_ends_at)}` : ""}`
                          : p.sale_starts_at && new Date(p.sale_starts_at) > new Date()
                            ? `Promoción desde ${formatDateTime(p.sale_starts_at)}`
                            : "Promoción vencida"}
                      </Tag>
                    )}
                  </div>
                </div>
                <div className="text-right text-sm">
                  {p.download_file ? (
                    <span className="font-semibold">Gratis</span>
                  ) : saleActive ? (
                    <>
                      <span className="line-through text-gray-400 mr-2">$ {formatCOP(p.price)}</span>
                      <span className="font-semibold">$ {formatCOP(p.sale_price!)}</span>
                    </>
                  ) : (
                    <span className="font-semibold">$ {formatCOP(p.price)}</span>
                  )}
                </div>
                <div className="flex gap-2 text-sm">
                  <form action={setProductActive.bind(null, p.id, !p.active)}>
                    <button type="submit" className="border rounded-md px-3 py-1.5 hover:bg-gray-100">
                      {p.active ? "Ocultar" : "Publicar"}
                    </button>
                  </form>
                  <Link href={`/admin/productos/${p.id}`} className="border rounded-md px-3 py-1.5 hover:bg-gray-100">
                    Editar
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Tag({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${className}`}>{children}</span>;
}

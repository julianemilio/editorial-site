import Link from "next/link";
import { formatCOP } from "@/lib/format";
import { Product } from "@/types/product";

export default function ProductTile({ producto }: { producto: Product }) {
  return (
    <Link
      href={`/productos/${producto.slug}`}
      className="group flex flex-col text-left"
    >
      <div className="overflow-hidden rounded-lg bg-gray-50 aspect-[3/4]">
        <img
          src={producto.coverImage}
          alt={producto.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
      </div>
      <h3 className="mt-3 font-semibold text-lg leading-tight">{producto.title}</h3>
      {producto.author && <p className="text-sm text-gray-600">{producto.author}</p>}
      <p className="mt-1 text-sm">
        {producto.freeDownload ? (
          <span className="font-bold">Gratis · PDF</span>
        ) : producto.salePrice !== null ? (
          <>
            <span className="line-through text-gray-400 mr-2">${formatCOP(producto.price)}</span>
            <span className="font-bold">${formatCOP(producto.salePrice)} COP</span>
          </>
        ) : (
          <span className="font-bold">${formatCOP(producto.price)} COP</span>
        )}
      </p>
    </Link>
  );
}

"use client";
import { useCart } from "@/context/CartContext";
import { formatCOP } from "@/lib/format";
import { Product, effectivePrice } from "@/types/product";
import DownloadForm from "./DownloadForm";

export default function BookCard({ producto }: { producto: Product }) {
  const { addToCart } = useCart();

  const handleAdd = () => {
    addToCart({
      id: producto.id,
      title: producto.title,
      price: effectivePrice(producto),
      quantity: 1,
      image: producto.coverImage,
    });
    console.log(`🛒 "${producto.title}" agregado al carrito`);
  };

  return (
    <article className="border border-gray-200 rounded-lg p-6 flex flex-col md:flex-row gap-6 bg-white">
      <div className="flex justify-center md:w-1/3">
        <img
          src={producto.coverImage}
          alt={producto.title}
          className="rounded shadow-md max-w-xs w-full"
        />
      </div>

      <div className="flex flex-col md:w-2/3 justify-center text-left">
        <h2 className="text-3xl font-bold mb-2">{producto.title}</h2>
        {producto.author && (
          <p className="font-medium mb-4 text-lg">{producto.author}</p>
        )}
        <p className="text-gray-600 italic mb-6 leading-relaxed whitespace-pre-line">
          {producto.description}
        </p>

        {producto.freeDownload ? (
          <>
            <p className="text-lg mb-4">
              <span className="font-bold">Gratis</span> · libro digital en PDF
            </p>
            <DownloadForm slug={producto.slug} />
          </>
        ) : (
          <>
            <p className="font-semibold mb-1">{producto.priceLabel ?? "Precio:"}</p>
            <p className="text-lg mb-4">
              {producto.salePrice !== null ? (
                <>
                  <span className="line-through text-gray-400 mr-2">
                    ${formatCOP(producto.price)}
                  </span>
                  <span className="font-bold">${formatCOP(producto.salePrice)} COP</span>
                </>
              ) : (
                <span className="font-bold">${formatCOP(producto.price)} COP</span>
              )}
            </p>

            <button
              onClick={handleAdd}
              className="bg-[#171717] text-white px-5 py-2 rounded-full font-medium hover:bg-[#0B0B0C] transition"
            >
              Agregar al carrito
            </button>
          </>
        )}
      </div>
    </article>
  );
}

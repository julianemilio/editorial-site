import BookHighlight from "@/components/BookHighlight";
import ProductGrid from "@/components/ProductGrid";
import { getProducts } from "@/lib/products";

export const revalidate = 60;

export const metadata = {
  title: "Libros y productos | Coneja Libros Ilustrados",
};

export default async function CatalogPage() {
  const productos = await getProducts();

  // Con un solo producto se muestra su ficha completa en lugar de una cuadrícula de una tarjeta.
  if (productos.length === 1) {
    return (
      <main className="flex flex-col items-center justify-center bg-white text-[#171717]">
        <BookHighlight producto={productos[0]} />
      </main>
    );
  }

  const libros = productos.filter((p) => p.category === "libro");
  const otros = productos.filter((p) => p.category === "producto");

  return (
    <main className="w-full bg-white text-[#171717]">
      <div className="mx-auto max-w-6xl p-6 md:p-8 flex flex-col gap-12">
        {productos.length === 0 ? (
          <p className="py-20 text-center text-gray-500">Muy pronto nuevos libros.</p>
        ) : (
          <>
            <ProductGrid title="Libros" productos={libros} />
            <ProductGrid title="Otros productos" productos={otros} />
          </>
        )}
      </div>
    </main>
  );
}

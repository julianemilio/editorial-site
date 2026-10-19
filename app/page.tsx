import Link from "next/link";
import BookHighlight from "@/components/BookHighlight";
import { getFeaturedProduct } from "@/lib/products";

// El catálogo vive en Supabase: se regenera cada minuto para reflejar cambios.
export const revalidate = 60;

export default async function HomePage() {
  const destacado = await getFeaturedProduct();

  return (
    <main className="flex flex-col items-center justify-center bg-white text-[#171717]">
      {destacado ? (
        <BookHighlight producto={destacado} />
      ) : (
        <p className="py-20 text-gray-500">Muy pronto nuevos libros.</p>
      )}
      <Link
        href="/libros"
        className="mb-12 inline-block border border-[#171717] px-6 py-3 rounded-full font-medium hover:bg-[#171717] hover:text-white transition"
      >
        Ver todo el catálogo
      </Link>
    </main>
  );
}

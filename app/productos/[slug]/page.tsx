import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BookHighlight from "@/components/BookHighlight";
import { getProductBySlug } from "@/lib/products";

export const revalidate = 60;

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const producto = await getProductBySlug((await params).slug);
  if (!producto) return {};
  return {
    title: `${producto.title} | Coneja Libros Ilustrados`,
    description: producto.description,
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const producto = await getProductBySlug((await params).slug);
  if (!producto) notFound();

  return (
    <main className="flex flex-col items-center justify-center bg-white text-[#171717]">
      <BookHighlight producto={producto} />
    </main>
  );
}

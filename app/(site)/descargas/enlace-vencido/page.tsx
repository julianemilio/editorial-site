import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Enlace de descarga vencido | Coneja Libros Ilustrados",
  robots: { index: false },
};

export default function EnlaceVencidoPage() {
  return (
    <main className="flex flex-col items-center bg-white text-[#171717] px-6 py-20 text-center">
      <h1 className="text-3xl font-bold mb-4">Este enlace ya no funciona</h1>
      <p className="max-w-md text-gray-600 mb-8">
        Los enlaces de descarga duran 30 días. Puedes pedir uno nuevo desde la página del libro.
      </p>
      <Link
        href="/libros"
        className="bg-[#171717] text-white px-5 py-2 rounded-full font-medium hover:bg-[#0B0B0C] transition"
      >
        Ver libros
      </Link>
    </main>
  );
}

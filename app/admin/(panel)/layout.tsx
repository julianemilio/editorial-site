import Link from "next/link";
import { ReactNode } from "react";
import { requireAdmin } from "@/lib/admin/session";
import { logout } from "../actions";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const email = await requireAdmin();

  return (
    <>
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/admin/pedidos" className="flex items-center gap-2 font-semibold">
            <img src="/coneja-logo.jpg" alt="" className="w-9 h-9 object-contain" />
            Admin
          </Link>
          <nav className="flex gap-4 text-sm font-medium">
            <Link href="/admin/pedidos" className="hover:underline">Pedidos</Link>
            <Link href="/admin/productos" className="hover:underline">Productos</Link>
            <Link href="/admin/descargas" className="hover:underline">Descargas</Link>
            <Link href="/admin/envios" className="hover:underline">Envíos</Link>
            <Link href="/" target="_blank" className="hover:underline text-gray-500">Ver tienda ↗</Link>
          </nav>
          <form action={logout} className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-gray-500 hidden sm:inline">{email}</span>
            <button type="submit" className="border rounded-md px-3 py-1 hover:bg-gray-100">Salir</button>
          </form>
        </div>
      </header>
      <main className="max-w-6xl mx-auto p-4 md:p-6">{children}</main>
    </>
  );
}

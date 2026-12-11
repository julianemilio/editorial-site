import Link from "next/link";
import { requireAdmin } from "@/lib/admin/session";
import ProductForm from "../ProductForm";

export default async function NewProductPage() {
  await requireAdmin();

  return (
    <div>
      <Link href="/admin/productos" className="text-sm text-gray-500 hover:underline">← Productos</Link>
      <h1 className="text-2xl font-semibold mt-2 mb-6">Nuevo producto</h1>
      <ProductForm />
    </div>
  );
}

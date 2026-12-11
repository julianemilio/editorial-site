"use client";

import { deleteProduct } from "../actions";

export default function DeleteProductButton({ productId, title }: { productId: string; title: string }) {
  return (
    <form
      action={deleteProduct.bind(null, productId)}
      onSubmit={(e) => {
        if (!confirm(`¿Borrar "${title}" de forma permanente?`)) e.preventDefault();
      }}
    >
      <button type="submit" className="border border-red-300 text-red-700 rounded-md px-4 py-2 text-sm hover:bg-red-50">
        Borrar producto
      </button>
    </form>
  );
}

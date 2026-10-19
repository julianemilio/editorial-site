import { Product } from "@/types/product";
import ProductTile from "./ProductTile";

// Con pocos productos las tarjetas crecen y se centran para no dejar media pantalla vacía.
const layoutFor = (count: number) => {
  if (count === 1) return { width: "max-w-xs", cols: "grid-cols-1" };
  if (count === 2) return { width: "max-w-3xl", cols: "grid-cols-2" };
  if (count === 3) return { width: "max-w-5xl", cols: "grid-cols-2 md:grid-cols-3" };
  return { width: "max-w-none", cols: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" };
};

export default function ProductGrid({ title, productos }: { title: string; productos: Product[] }) {
  if (productos.length === 0) return null;

  const { width, cols } = layoutFor(productos.length);

  return (
    <section className={`w-full mx-auto ${width}`}>
      <h2 className="text-2xl font-semibold mb-6">{title}</h2>
      <div className={`grid ${cols} gap-6 md:gap-10`}>
        {productos.map((p) => (
          <ProductTile key={p.id} producto={p} />
        ))}
      </div>
    </section>
  );
}

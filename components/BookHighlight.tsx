import { Product } from "@/types/product";
import BookCard from "./BookCard";
import BookGallery from "./BookGallery";

export default function BookHighlight({ producto }: { producto: Product }) {
  return (
    <section className="max-w-6xl mx-auto mt-8 p-8">
      <BookCard producto={producto} />
      {producto.gallery.length > 0 && <BookGallery images={producto.gallery} />}
    </section>
  );
}

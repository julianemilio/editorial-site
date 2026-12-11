// lib/products.ts
// Lectura del catálogo desde Supabase (tabla `products`).
import { supabaseServer } from "@/lib/supabaseServer";
import { GalleryImage, Product, ProductCategory } from "@/types/product";

const COLUMNS =
    "id, slug, category, title, author, description, price, sale_price, sale_starts_at, sale_ends_at, price_label, cover_image, gallery, featured, download_file";

interface ProductRow {
    id: string;
    slug: string;
    category: ProductCategory;
    title: string;
    author: string | null;
    description: string;
    price: number;
    sale_price: number | null;
    sale_starts_at: string | null;
    sale_ends_at: string | null;
    price_label: string | null;
    cover_image: string;
    gallery: GalleryImage[] | null;
    featured: boolean;
    download_file: string | null;
}

/** El precio de oferta solo cuenta dentro de las fechas de la promoción (si las tiene). */
export function isSaleActive(
    row: Pick<ProductRow, "sale_price" | "sale_starts_at" | "sale_ends_at">,
    now = new Date()
) {
    if (row.sale_price === null) return false;
    if (row.sale_starts_at && new Date(row.sale_starts_at) > now) return false;
    if (row.sale_ends_at && new Date(row.sale_ends_at) <= now) return false;
    return true;
}

const toProduct = (row: ProductRow): Product => ({
    id: row.id,
    slug: row.slug,
    category: row.category,
    title: row.title,
    author: row.author,
    description: row.description,
    price: row.price,
    salePrice: isSaleActive(row) ? row.sale_price : null,
    priceLabel: row.price_label,
    coverImage: row.cover_image,
    gallery: row.gallery ?? [],
    featured: row.featured,
    // La ruta del PDF nunca sale del servidor; solo se indica que es descargable.
    freeDownload: row.download_file !== null,
});

const activeProducts = () =>
    supabaseServer
        .from("products")
        .select(COLUMNS)
        .eq("active", true)
        .order("sort_order")
        .order("created_at");

export async function getProducts(category?: ProductCategory): Promise<Product[]> {
    let query = activeProducts();
    if (category) query = query.eq("category", category);

    const { data, error } = await query;
    if (error) {
        console.error("❌ Error cargando productos:", error);
        return [];
    }
    return (data as ProductRow[]).map(toProduct);
}

export async function getFeaturedProduct(): Promise<Product | null> {
    const { data, error } = await activeProducts().eq("featured", true).limit(1);
    if (error) {
        console.error("❌ Error cargando producto destacado:", error);
        return null;
    }
    const row = (data as ProductRow[])[0];
    return row ? toProduct(row) : null;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
    const { data, error } = await activeProducts().eq("slug", slug).maybeSingle();
    if (error) {
        console.error(`❌ Error cargando producto ${slug}:`, error);
        return null;
    }
    return data ? toProduct(data as ProductRow) : null;
}

/** Productos activos por id; se usa para recalcular precios al crear la orden. */
export async function getProductsByIds(ids: string[]): Promise<Map<string, Product>> {
    const { data, error } = await activeProducts().in("id", ids);
    if (error) throw error;
    return new Map((data as ProductRow[]).map((row) => [row.id, toProduct(row)]));
}

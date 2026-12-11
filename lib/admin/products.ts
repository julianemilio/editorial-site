// lib/admin/products.ts
// Productos para el panel (incluye inactivos). Llamar solo tras requireAdmin().
import { supabaseServer } from "@/lib/supabaseServer";
import { GalleryImage, ProductCategory } from "@/types/product";

export const PRODUCT_IMAGES_BUCKET = "product-images";

export interface AdminProduct {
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
    gallery: GalleryImage[];
    active: boolean;
    featured: boolean;
    sort_order: number;
    /** Ruta del PDF en el bucket privado; si existe, el producto es de descarga gratuita. */
    download_file: string | null;
    updated_at: string;
}

export async function getAdminProducts(): Promise<AdminProduct[]> {
    const { data, error } = await supabaseServer
        .from("products")
        .select("*")
        .order("sort_order")
        .order("created_at");
    if (error) throw error;
    return data as AdminProduct[];
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
    const { data, error } = await supabaseServer.from("products").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data as AdminProduct | null;
}

/** Imágenes en el orden que muestra el formulario: la primera es la portada. */
export function productImages(product: Pick<AdminProduct, "cover_image" | "gallery">): GalleryImage[] {
    const gallery = product.gallery ?? [];
    if (gallery.some((img) => img.src === product.cover_image)) {
        return [
            ...gallery.filter((img) => img.src === product.cover_image),
            ...gallery.filter((img) => img.src !== product.cover_image),
        ];
    }
    return [{ src: product.cover_image, title: "Portada" }, ...gallery];
}

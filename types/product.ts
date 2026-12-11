// /types/product.ts

export type ProductCategory = "libro" | "producto";

export interface GalleryImage {
    src: string;
    title?: string;
}

export interface Product {
    id: string;
    slug: string;
    category: ProductCategory;
    title: string;
    author: string | null;
    description: string;
    price: number;
    salePrice: number | null;
    priceLabel: string | null;
    coverImage: string;
    gallery: GalleryImage[];
    featured: boolean;
    /** Libro digital en PDF que se descarga gratis dejando el correo. */
    freeDownload: boolean;
}

/** Precio que realmente se cobra. */
export const effectivePrice = (product: Pick<Product, "price" | "salePrice">) =>
    product.salePrice ?? product.price;

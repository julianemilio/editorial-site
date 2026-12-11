"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/session";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/admin/products";
import { DIGITAL_FILES_BUCKET, isDownloadFilePath } from "@/lib/downloads";
import { supabaseServer } from "@/lib/supabaseServer";
import { GalleryImage } from "@/types/product";

export interface ProductFormState {
    error?: string;
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 50 * 1024 * 1024;

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

/** Entero en pesos; acepta "80.000" o "80000". Vacío = null. */
function money(value: string): number | null | "invalid" {
    if (!value) return null;
    const digits = value.replace(/[.\s$]/g, "");
    if (!/^\d+$/.test(digits)) return "invalid";
    return Number(digits);
}

/** El input datetime-local llega sin zona horaria; se interpreta en hora de Colombia (UTC-5). */
function bogotaDate(value: string): string | null {
    return value ? new Date(`${value}:00-05:00`).toISOString() : null;
}

/** Solo imágenes de /public o del Storage del proyecto (next/image rechaza otros dominios). */
const isAllowedImage = (src: string) =>
    (src.startsWith("/") && !src.startsWith("//")) ||
    src.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`);

function parseImages(raw: string): GalleryImage[] | null {
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return null;
        return parsed
            .filter((img) => typeof img?.src === "string" && isAllowedImage(img.src))
            .map((img) => ({ src: img.src, title: typeof img.title === "string" ? img.title.trim() : "" }));
    } catch {
        return null;
    }
}

function revalidateStore(slug?: string) {
    revalidatePath("/");
    revalidatePath("/libros");
    if (slug) revalidatePath(`/productos/${slug}`);
    revalidatePath("/admin/productos");
}

export async function saveProduct(
    productId: string | null,
    _prev: ProductFormState,
    formData: FormData
): Promise<ProductFormState> {
    await requireAdmin();

    const title = text(formData, "title");
    const slug = text(formData, "slug").toLowerCase();
    const category = text(formData, "category");
    // Con PDF el producto es de descarga gratuita: precio 0 y sin promoción.
    const downloadFile = text(formData, "downloadFile") || null;
    const price = downloadFile ? 0 : money(text(formData, "price"));
    const salePrice = downloadFile ? null : money(text(formData, "salePrice"));
    const saleStartsAt = bogotaDate(text(formData, "saleStartsAt"));
    const saleEndsAt = bogotaDate(text(formData, "saleEndsAt"));
    const images = parseImages(text(formData, "images"));
    const sortOrder = Number(text(formData, "sortOrder") || 0);
    const featured = formData.get("featured") === "on";

    if (!title) return { error: "El título es obligatorio." };
    if (!SLUG_RE.test(slug)) return { error: "La dirección (slug) solo puede tener minúsculas, números y guiones." };
    if (category !== "libro" && category !== "producto") return { error: "Categoría inválida." };
    if (downloadFile && !isDownloadFilePath(downloadFile)) return { error: "El PDF no es válido; vuelve a subirlo." };
    if (price === null || price === "invalid") return { error: "El precio debe ser un número en pesos." };
    if (salePrice === "invalid") return { error: "El precio de oferta debe ser un número en pesos." };
    if (salePrice !== null && salePrice >= price) return { error: "El precio de oferta debe ser menor que el precio normal." };
    if (saleStartsAt && saleEndsAt && saleStartsAt >= saleEndsAt) return { error: "La promoción debe terminar después de empezar." };
    if (!images || images.length === 0) return { error: "Agrega al menos una imagen (la primera es la portada)." };
    if (!Number.isInteger(sortOrder)) return { error: "El orden debe ser un número entero." };

    const row = {
        title,
        slug,
        category,
        author: text(formData, "author") || null,
        description: text(formData, "description"),
        price,
        sale_price: salePrice,
        sale_starts_at: salePrice === null ? null : saleStartsAt,
        sale_ends_at: salePrice === null ? null : saleEndsAt,
        price_label: text(formData, "priceLabel") || null,
        cover_image: images[0].src,
        // Con una sola imagen no se muestra galería.
        gallery: images.length > 1 ? images : [],
        active: formData.get("active") === "on",
        featured,
        sort_order: sortOrder,
        download_file: downloadFile,
    };

    // PDF anterior, para borrarlo del Storage si se reemplazó o se quitó.
    const previousFile = productId
        ? (await supabaseServer.from("products").select("download_file").eq("id", productId).single()).data?.download_file
        : null;

    const { data, error } = productId
        ? await supabaseServer.from("products").update(row).eq("id", productId).select("id").single()
        : await supabaseServer.from("products").insert(row).select("id").single();

    if (error) {
        if (error.code === "23505") return { error: `Ya existe un producto con la dirección "${slug}".` };
        console.error("❌ Error guardando producto:", error);
        return { error: "No se pudo guardar el producto." };
    }

    if (previousFile && previousFile !== downloadFile) {
        await removeDigitalFile(previousFile);
    }

    // Solo un producto destacado en el inicio.
    if (featured) {
        await supabaseServer.from("products").update({ featured: false }).neq("id", data.id).eq("featured", true);
    }

    revalidateStore(slug);
    redirect("/admin/productos");
}

export async function deleteProduct(productId: string) {
    await requireAdmin();
    // Los pedidos guardan copia de los productos comprados, así que borrar no los afecta.
    const { data: deleted, error } = await supabaseServer
        .from("products")
        .delete()
        .eq("id", productId)
        .select("download_file")
        .maybeSingle();
    if (error) {
        console.error("❌ Error borrando producto:", error);
        throw new Error("No se pudo borrar el producto");
    }
    if (deleted?.download_file) await removeDigitalFile(deleted.download_file);
    revalidateStore();
    redirect("/admin/productos");
}

export async function setProductActive(productId: string, active: boolean) {
    await requireAdmin();
    const { data, error } = await supabaseServer
        .from("products")
        .update({ active })
        .eq("id", productId)
        .select("slug")
        .single();
    if (error) {
        console.error("❌ Error cambiando visibilidad:", error);
        throw new Error("No se pudo actualizar el producto");
    }
    revalidateStore(data.slug);
}

/**
 * Crea una URL firmada para que el navegador suba una imagen directo a Supabase
 * Storage (así no pasa por el límite de tamaño de las server actions).
 */
export async function createImageUpload(contentType: string, size: number) {
    await requireAdmin();

    const ext = IMAGE_TYPES[contentType];
    if (!ext) return { error: "Formato no permitido. Usa JPG, PNG o WebP." };
    if (size > MAX_IMAGE_BYTES) return { error: "La imagen pesa más de 5 MB." };

    const path = `${randomUUID()}.${ext}`;
    const bucket = supabaseServer.storage.from(PRODUCT_IMAGES_BUCKET);
    const { data, error } = await bucket.createSignedUploadUrl(path);
    if (error) {
        console.error("❌ Error creando URL de subida:", error);
        return { error: "No se pudo preparar la subida." };
    }

    return { path: data.path, token: data.token, publicUrl: bucket.getPublicUrl(data.path).data.publicUrl };
}

/** Borra un PDF del Storage; si falla solo queda un archivo huérfano, así que no se interrumpe. */
async function removeDigitalFile(path: string) {
    const { error } = await supabaseServer.storage.from(DIGITAL_FILES_BUCKET).remove([path]);
    if (error) console.error("⚠️ No se pudo borrar el PDF anterior:", error);
}

/** URL firmada para subir el PDF del libro digital al bucket privado. */
export async function createPdfUpload(contentType: string, size: number) {
    await requireAdmin();

    if (contentType !== "application/pdf") return { error: "El archivo debe ser un PDF." };
    if (size > MAX_PDF_BYTES) return { error: "El PDF pesa más de 50 MB." };

    const { data, error } = await supabaseServer.storage
        .from(DIGITAL_FILES_BUCKET)
        .createSignedUploadUrl(`${randomUUID()}.pdf`);
    if (error) {
        console.error("❌ Error creando URL de subida del PDF:", error);
        return { error: "No se pudo preparar la subida." };
    }
    return { path: data.path, token: data.token };
}

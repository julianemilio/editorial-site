// lib/downloads.ts
// Libros digitales gratuitos: solicitudes de descarga y entrega del PDF. Solo server-side.
import { randomBytes } from "crypto";
import { supabaseServer } from "@/lib/supabaseServer";

export const DIGITAL_FILES_BUCKET = "digital-files";

/** Cuánto dura el enlace personal que llega por correo. */
export const DOWNLOAD_LINK_DAYS = 30;
/** Cuánto dura la URL firmada de Storage a la que se redirige (solo para iniciar la descarga). */
const SIGNED_URL_SECONDS = 60;
/** Máximo de correos por dirección en una hora (evita usar el formulario para enviar spam). */
export const MAX_REQUESTS_PER_HOUR = 3;

export const newDownloadToken = () => randomBytes(24).toString("base64url");
export const isDownloadToken = (value: string) => /^[A-Za-z0-9_-]{32}$/.test(value);

/** Ruta válida dentro del bucket: la genera el servidor al subir (uuid.pdf). */
export const isDownloadFilePath = (value: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.pdf$/.test(value);

/** Solicitudes recientes del mismo correo, para limitar envíos repetidos. */
export async function recentRequestCount(email: string) {
    const since = new Date(Date.now() - 3600 * 1000).toISOString();
    const { count, error } = await supabaseServer
        .from("download_requests")
        .select("id", { count: "exact", head: true })
        .eq("email", email)
        .gte("created_at", since);
    if (error) throw error;
    return count ?? 0;
}

/** Producto descargable (activo y con PDF) por slug. */
export async function getDownloadableProduct(slug: string) {
    const { data, error } = await supabaseServer
        .from("products")
        .select("id, slug, title, download_file")
        .eq("slug", slug)
        .eq("active", true)
        .not("download_file", "is", null)
        .maybeSingle();
    if (error) throw error;
    return data as { id: string; slug: string; title: string; download_file: string } | null;
}

/**
 * Resuelve un enlace personal: devuelve una URL firmada de corta duración para el PDF
 * y suma la descarga. null si el enlace no existe, venció o el producto ya no tiene PDF.
 */
export async function resolveDownload(token: string): Promise<string | null> {
    const { data: request, error } = await supabaseServer
        .from("download_requests")
        .select("id, created_at, downloads, product:products (slug, active, download_file)")
        .eq("token", token)
        .maybeSingle();
    if (error) throw error;
    if (!request) return null;

    const ageDays = (Date.now() - new Date(request.created_at).getTime()) / 86_400_000;
    if (ageDays > DOWNLOAD_LINK_DAYS) return null;

    const product = request.product as unknown as { slug: string; active: boolean; download_file: string | null } | null;
    if (!product?.active || !product.download_file) return null;

    const { data: signed, error: signError } = await supabaseServer.storage
        .from(DIGITAL_FILES_BUCKET)
        .createSignedUrl(product.download_file, SIGNED_URL_SECONDS, { download: `${product.slug}.pdf` });
    if (signError) throw signError;

    await supabaseServer
        .from("download_requests")
        .update({ downloads: request.downloads + 1, last_downloaded_at: new Date().toISOString() })
        .eq("id", request.id);

    return signed.signedUrl;
}

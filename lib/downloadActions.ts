"use server";

import { CONFIG } from "@/lib/config";
import {
    DOWNLOAD_LINK_DAYS,
    MAX_REQUESTS_PER_HOUR,
    getDownloadableProduct,
    newDownloadToken,
    recentRequestCount,
} from "@/lib/downloads";
import { buildDownloadLinkEmail } from "@/lib/emails/downloadLink";
import { sendMail } from "@/lib/mailer";
import { supabaseServer } from "@/lib/supabaseServer";

export interface DownloadState {
    ok?: boolean;
    email?: string;
    error?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Registra la solicitud y envía al correo el enlace personal de descarga. */
export async function requestDownload(slug: string, _prev: DownloadState, formData: FormData): Promise<DownloadState> {
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const consent = formData.get("consent") === "on";
    const newsletter = formData.get("newsletter") === "on";

    // Campo oculto que solo llenan los bots: se responde como si todo hubiera salido bien.
    if (String(formData.get("website") ?? "") !== "") return { ok: true, email };

    if (!name || name.length > 120) return { error: "Escribe tu nombre." };
    if (!EMAIL_RE.test(email) || email.length > 254) return { error: "Escribe un correo válido." };
    if (!consent) return { error: "Para enviarte el libro necesitamos tu autorización de tratamiento de datos." };

    try {
        const product = await getDownloadableProduct(slug);
        if (!product) return { error: "Este libro ya no está disponible para descarga." };

        if ((await recentRequestCount(email)) >= MAX_REQUESTS_PER_HOUR) {
            return { error: "Ya te enviamos el enlace a este correo. Revisa tu bandeja de entrada y la carpeta de spam." };
        }

        const token = newDownloadToken();
        const { error } = await supabaseServer.from("download_requests").insert({
            product_id: product.id,
            product_title: product.title,
            name,
            email,
            newsletter,
            consent_at: new Date().toISOString(),
            token,
        });
        if (error) throw error;

        await sendMail({
            to: email,
            ...buildDownloadLinkEmail({
                name,
                productTitle: product.title,
                downloadUrl: `${CONFIG.domain}/descargas/${token}`,
                validDays: DOWNLOAD_LINK_DAYS,
            }),
        });

        return { ok: true, email };
    } catch (err) {
        console.error("❌ Error en solicitud de descarga:", err);
        return { error: "No pudimos enviarte el correo. Intenta de nuevo en unos minutos." };
    }
}

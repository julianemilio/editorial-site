// lib/admin/downloads.ts
// Solicitudes de descarga para el panel. Llamar solo tras requireAdmin().
import { supabaseServer } from "@/lib/supabaseServer";

export interface AdminDownloadRequest {
    id: string;
    product_title: string;
    name: string;
    email: string;
    newsletter: boolean;
    consent_at: string;
    downloads: number;
    last_downloaded_at: string | null;
    created_at: string;
}

const COLUMNS = "id, product_title, name, email, newsletter, consent_at, downloads, last_downloaded_at, created_at";

export async function getDownloadRequests(limit?: number): Promise<AdminDownloadRequest[]> {
    let query = supabaseServer.from("download_requests").select(COLUMNS).order("created_at", { ascending: false });
    if (limit) query = query.limit(limit);
    const { data, error } = await query;
    if (error) throw error;
    return data as AdminDownloadRequest[];
}

export async function getDownloadStats() {
    const { data, error } = await supabaseServer.from("download_requests").select("email, newsletter");
    if (error) throw error;
    const rows = data as { email: string; newsletter: boolean }[];
    return {
        requests: rows.length,
        people: new Set(rows.map((r) => r.email)).size,
        newsletter: new Set(rows.filter((r) => r.newsletter).map((r) => r.email)).size,
    };
}

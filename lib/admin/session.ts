// lib/admin/session.ts
// Sesión de Supabase Auth en cookies para el panel /admin. Solo server-side.
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { supabaseServer } from "@/lib/supabaseServer";

export async function createAuthClient() {
    const cookieStore = await cookies();
    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll: () => cookieStore.getAll(),
                setAll(cookiesToSet) {
                    // En Server Components no se pueden escribir cookies; proxy.ts ya refresca la sesión.
                    try {
                        cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
                    } catch {}
                },
            },
        }
    );
}

/** Correo del administrador con sesión activa, o null si no hay sesión o no está en admin_users. */
export const getAdminEmail = cache(async (): Promise<string | null> => {
    const auth = await createAuthClient();
    const { data } = await auth.auth.getUser();
    const email = data.user?.email?.toLowerCase();
    if (!email) return null;

    const { data: admin, error } = await supabaseServer
        .from("admin_users")
        .select("email")
        .eq("email", email)
        .maybeSingle();

    if (error) {
        console.error("❌ Error consultando admin_users:", error);
        return null;
    }
    return admin ? email : null;
});

/** Usar al inicio de cada página y server action del panel. */
export async function requireAdmin() {
    const email = await getAdminEmail();
    if (!email) redirect("/admin/login");
    return email;
}

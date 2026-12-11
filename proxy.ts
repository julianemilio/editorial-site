import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Refresca la sesión de Supabase Auth del panel /admin y manda al login a quien
 * no tenga sesión. La verificación real de administrador se hace en el servidor
 * (lib/admin/session.ts) en cada página y acción.
 */
export async function proxy(request: NextRequest) {
    let response = NextResponse.next({ request });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll: () => request.cookies.getAll(),
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                    response = NextResponse.next({ request });
                    cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
                },
            },
        }
    );

    const { data } = await supabase.auth.getUser();
    const isLogin = request.nextUrl.pathname === "/admin/login";

    if (!data.user && !isLogin) {
        return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return response;
}

export const config = {
    matcher: ["/admin/:path*"],
};

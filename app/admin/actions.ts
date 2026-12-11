"use server";

import { redirect } from "next/navigation";
import { createAuthClient, getAdminEmail } from "@/lib/admin/session";

export interface LoginState {
    error?: string;
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");
    if (!email || !password) return { error: "Ingresa correo y contraseña." };

    const auth = await createAuthClient();
    const { error } = await auth.auth.signInWithPassword({ email, password });
    if (error) return { error: "Correo o contraseña incorrectos." };

    if (!(await getAdminEmail())) {
        await auth.auth.signOut();
        return { error: "Esta cuenta no tiene acceso al panel." };
    }

    redirect("/admin/pedidos");
}

export async function logout() {
    const auth = await createAuthClient();
    await auth.auth.signOut();
    redirect("/admin/login");
}

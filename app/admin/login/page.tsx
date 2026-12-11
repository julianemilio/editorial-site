import { redirect } from "next/navigation";
import { getAdminEmail } from "@/lib/admin/session";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  if (await getAdminEmail()) redirect("/admin/pedidos");

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-white border rounded-lg p-8 shadow-sm">
        <img src="/coneja-logo.jpg" alt="Coneja" className="w-20 h-20 mx-auto mb-4 object-contain" />
        <h1 className="text-xl font-semibold text-center mb-6">Panel de administración</h1>
        <LoginForm />
      </div>
    </main>
  );
}

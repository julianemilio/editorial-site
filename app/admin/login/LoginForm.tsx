"use client";

import { useActionState } from "react";
import { login, LoginState } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="email">Correo</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="w-full border rounded-md p-2" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="password">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="w-full border rounded-md p-2" />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-black text-white py-2.5 rounded-md font-semibold hover:bg-gray-900 disabled:opacity-50"
      >
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

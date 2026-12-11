"use client";

import { useActionState } from "react";
import { DownloadState, requestDownload } from "@/lib/downloadActions";

const INPUT = "w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#171717]";

/** Formulario para recibir por correo el enlace del libro digital gratuito. */
export default function DownloadForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<DownloadState, FormData>(
    requestDownload.bind(null, slug),
    {}
  );

  if (state.ok) {
    return (
      <div className="rounded-lg bg-gray-50 border border-gray-200 p-5" role="status">
        <p className="font-semibold mb-1">¡Listo! Revisa tu correo.</p>
        <p className="text-sm text-gray-600">
          Enviamos el enlace de descarga a <strong>{state.email}</strong>. Si no lo ves en unos minutos,
          busca en la carpeta de spam o promociones.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-3 max-w-md">
      <p className="text-sm text-gray-600">Déjanos tus datos y te enviamos el PDF a tu correo.</p>

      <label className="block text-sm">
        <span className="block font-medium mb-1">Nombre</span>
        <input name="name" required maxLength={120} autoComplete="name" className={INPUT} />
      </label>
      <label className="block text-sm">
        <span className="block font-medium mb-1">Correo electrónico</span>
        <input name="email" type="email" required maxLength={254} autoComplete="email" className={INPUT} />
      </label>

      {/* Trampa para bots: invisible para personas. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <label className="flex items-start gap-2 text-xs text-gray-600">
        <input type="checkbox" name="consent" required className="mt-0.5" />
        <span>
          Autorizo a Coneja Libros Ilustrados a tratar mis datos personales para enviarme este libro,
          conforme a la Ley 1581 de 2012. Puedo pedir que los borren escribiendo a
          contacto@conejalibrosilustrados.com.
        </span>
      </label>
      <label className="flex items-start gap-2 text-xs text-gray-600">
        <input type="checkbox" name="newsletter" className="mt-0.5" />
        <span>Quiero recibir novedades de la editorial (opcional).</span>
      </label>

      {state.error && <p className="text-sm text-red-600" role="alert">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="bg-[#171717] text-white px-5 py-2 rounded-full font-medium hover:bg-[#0B0B0C] transition disabled:opacity-50"
      >
        {pending ? "Enviando..." : "Recibir el libro gratis"}
      </button>
    </form>
  );
}

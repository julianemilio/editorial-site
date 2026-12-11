"use client";

import { useActionState } from "react";
import { resendShippedEmail, shipOrder, ShipState } from "../actions";

const CARRIERS = ["Servientrega", "Interrapidísimo", "Coordinadora", "Envía", "TCC", "Deprisa", "4-72"];

interface Props {
  orderId: string;
  shipped: boolean;
  emailSent: boolean;
  defaults: { carrier: string; trackingNumber: string; trackingUrl: string };
}

export default function ShippingForm({ orderId, shipped, emailSent, defaults }: Props) {
  const [state, action, pending] = useActionState<ShipState, FormData>(shipOrder.bind(null, orderId), {});
  const [resendState, resend, resending] = useActionState<ShipState>(resendShippedEmail.bind(null, orderId), {});

  return (
    <div className="space-y-4">
      <form action={action} className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="carrier">Transportadora *</label>
          <input id="carrier" name="carrier" list="carriers" required defaultValue={defaults.carrier} className="w-full border rounded-md p-2" />
          <datalist id="carriers">
            {CARRIERS.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="trackingNumber">Número de guía *</label>
          <input id="trackingNumber" name="trackingNumber" required defaultValue={defaults.trackingNumber} className="w-full border rounded-md p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="trackingUrl">Enlace de rastreo (opcional)</label>
          <input id="trackingUrl" name="trackingUrl" type="url" placeholder="https://..." defaultValue={defaults.trackingUrl} className="w-full border rounded-md p-2" />
        </div>
        <label className="md:col-span-3 flex items-center gap-2 text-sm">
          <input type="checkbox" name="notify" defaultChecked={!emailSent} />
          Enviar correo al cliente con la guía
        </label>
        <div className="md:col-span-3">
          <button type="submit" disabled={pending} className="bg-black text-white px-5 py-2 rounded-md font-semibold hover:bg-gray-900 disabled:opacity-50">
            {pending ? "Guardando..." : shipped ? "Actualizar guía" : "Marcar como enviado"}
          </button>
        </div>
      </form>
      {state.message && <p className="text-sm text-green-700">{state.message}</p>}
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      {shipped && (
        <form action={resend} className="border-t pt-4 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={resending} className="border px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-100 disabled:opacity-50">
            {resending ? "Enviando..." : "Reenviar correo con la guía"}
          </button>
          {resendState.message && <span className="text-sm text-green-700">{resendState.message}</span>}
          {resendState.error && <span className="text-sm text-red-600">{resendState.error}</span>}
        </form>
      )}
    </div>
  );
}

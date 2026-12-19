"use client";

import { useActionState, useState } from "react";
import ShippingPromoBar from "@/components/ShippingPromoBar";
import { parseCOP } from "@/lib/format";
import { ShippingSettings } from "@/lib/shipping";
import { ShippingFormState, saveShippingSettings } from "./actions";

const FIELDS = [
  { name: "caliCost", label: "Envío a Cali *", hint: "0 = gratis", required: true },
  { name: "nationalCost", label: "Envío al resto del país *", hint: "0 = gratis", required: true },
  { name: "freeFrom", label: "Envío gratis desde (opcional)", hint: "Subtotal mínimo de productos. Vacío = sin promoción", required: false },
] as const;

export default function ShippingSettingsForm({ settings }: { settings: ShippingSettings }) {
  const [state, action, pending] = useActionState<ShippingFormState, FormData>(saveShippingSettings, {});
  const [edited, setEdited] = useState(false);
  const [values, setValues] = useState({
    caliCost: String(settings.caliCost),
    nationalCost: String(settings.nationalCost),
    freeFrom: settings.freeFrom === null ? "" : String(settings.freeFrom),
  });

  return (
    <form action={action} onSubmit={() => setEdited(false)} className="space-y-6">
      <section className="bg-white border rounded-lg p-5">
        <h2 className="font-semibold mb-4">Tarifas (COP)</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {FIELDS.map(({ name, label, hint, required }) => (
            <label key={name} className="block text-sm">
              <span className="block font-medium mb-1">{label}</span>
              <input
                name={name}
                inputMode="numeric"
                required={required}
                value={values[name]}
                onChange={(e) => {
                  setEdited(true);
                  setValues({ ...values, [name]: e.target.value });
                }}
                className="w-full border rounded-md p-2"
              />
              <span className="block text-xs text-gray-500 mt-1">{hint}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="bg-white border rounded-lg p-5">
        <h2 className="font-semibold mb-4">Así se verá la barra en la tienda</h2>
        <Preview {...values} />
      </section>

      {!edited && state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      {!edited && !pending && state.saved && <p role="status" className="text-sm text-green-700">Cambios guardados.</p>}

      <button
        type="submit"
        disabled={pending}
        className="bg-black text-white px-6 py-2.5 rounded-md font-semibold hover:bg-gray-900 disabled:opacity-50"
      >
        {pending ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}

function Preview(values: { caliCost: string; nationalCost: string; freeFrom: string }) {
  const caliCost = parseCOP(values.caliCost);
  const nationalCost = parseCOP(values.nationalCost);
  const freeFrom = parseCOP(values.freeFrom);

  if (typeof caliCost !== "number" || typeof nationalCost !== "number" || freeFrom === "invalid" || freeFrom === 0) {
    return <p className="text-sm text-gray-500">Completa las tarifas con valores válidos para ver la barra.</p>;
  }
  if (caliCost > 0 && nationalCost > 0 && freeFrom === null) {
    return <p className="text-sm text-gray-500">Sin promoción de envío: la barra no se muestra.</p>;
  }
  return <ShippingPromoBar settings={{ caliCost, nationalCost, freeFrom }} />;
}

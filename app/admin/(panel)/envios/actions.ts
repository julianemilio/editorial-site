"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/session";
import { parseCOP } from "@/lib/format";
import { supabaseServer } from "@/lib/supabaseServer";

export interface ShippingFormState {
    error?: string;
    saved?: boolean;
}

const MAX_AMOUNT = 10_000_000;

export async function saveShippingSettings(
    _prev: ShippingFormState,
    formData: FormData
): Promise<ShippingFormState> {
    await requireAdmin();

    const amount = (key: string) => parseCOP(String(formData.get(key) ?? ""));
    const caliCost = amount("caliCost");
    const nationalCost = amount("nationalCost");
    const freeFrom = amount("freeFrom");

    if (caliCost === null || caliCost === "invalid") return { error: "El envío a Cali debe ser un número en pesos (0 = gratis)." };
    if (nationalCost === null || nationalCost === "invalid") return { error: "El envío al resto del país debe ser un número en pesos (0 = gratis)." };
    if (freeFrom === "invalid") return { error: "El valor mínimo para envío gratis debe ser un número en pesos." };
    if (freeFrom === 0) return { error: "El valor mínimo debe ser mayor que 0. Para dar envío gratis en todos los pedidos, pon las dos tarifas en 0." };
    if (Math.max(caliCost, nationalCost, freeFrom ?? 0) > MAX_AMOUNT) return { error: "Alguno de los valores es demasiado alto; revísalo." };

    const { error } = await supabaseServer
        .from("shipping_settings")
        .upsert({ id: true, cali_cost: caliCost, national_cost: nationalCost, free_from: freeFrom });
    if (error) {
        console.error("❌ Error guardando tarifas de envío:", error);
        return { error: "No se pudieron guardar los costos de envío." };
    }

    // La barra y las tarifas están en el layout de toda la tienda.
    revalidatePath("/", "layout");
    return { saved: true };
}

// lib/shippingSettings.ts
// Lectura de las tarifas de envío (tabla `shipping_settings`). Solo server-side.
import { supabaseServer } from "@/lib/supabaseServer";
import { ShippingSettings } from "@/lib/shipping";

/** Lanza error si no se pueden leer: al cobrar no se debe adivinar la tarifa. */
export async function getShippingSettings(): Promise<ShippingSettings> {
    const { data, error } = await supabaseServer
        .from("shipping_settings")
        .select("cali_cost, national_cost, free_from")
        .single();
    if (error) throw error;
    return { caliCost: data.cali_cost, nationalCost: data.national_cost, freeFrom: data.free_from };
}

/** Para mostrar en la tienda: si falla la lectura, el sitio sigue funcionando sin anunciar promociones. */
export async function getStoreShippingSettings(): Promise<ShippingSettings | null> {
    try {
        return await getShippingSettings();
    } catch (error) {
        console.error("❌ Error cargando tarifas de envío:", error);
        return null;
    }
}

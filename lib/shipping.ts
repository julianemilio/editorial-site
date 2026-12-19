// /lib/shipping.ts
// Compartido por la tienda (cliente), el panel y /api/orders/create (servidor).

export interface ShippingSettings {
    caliCost: number;
    nationalCost: number;
    /** Subtotal mínimo para envío gratis; null = sin promoción. */
    freeFrom: number | null;
}

/** Costo del envío; null si todavía no se puede calcular porque falta la ciudad. */
export function shippingCost(city: string, subtotal: number, settings: ShippingSettings): number | null {
    const { caliCost, nationalCost, freeFrom } = settings;
    if (freeFrom !== null && subtotal >= freeFrom) return 0;
    if (caliCost === 0 && nationalCost === 0) return 0;

    const destination = city.trim().toLowerCase();
    if (!destination) return null;
    return destination === "cali" ? caliCost : nationalCost;
}

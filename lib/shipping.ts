// /lib/shipping.ts
// Compartido por el checkout (cliente) y /api/orders/create (servidor).

export const shippingCost = (city: string): number =>
    city.trim().toLowerCase() === "cali" ? 8000 : city.trim() ? 16000 : 0;

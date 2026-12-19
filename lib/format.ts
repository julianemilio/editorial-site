// /lib/format.ts

export const formatCOP = (value: number): string =>
    new Intl.NumberFormat("es-CO", {
        style: "decimal",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);

/** Entero en pesos; acepta "80.000" o "80000". Vacío = null. */
export function parseCOP(value: string): number | null | "invalid" {
    if (!value.trim()) return null;
    const digits = value.replace(/[.\s$]/g, "");
    if (!/^\d+$/.test(digits)) return "invalid";
    return Number(digits);
}

export const formatDateTime = (value: string | Date): string =>
    new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Bogota",
    }).format(new Date(value));

// lib/admin/orders.ts
// Consultas de pedidos para el panel. Usan la llave de servidor: llamar solo tras requireAdmin().
import { supabaseServer } from "@/lib/supabaseServer";
import { CartItem } from "@/types/order";

export interface AdminOrder {
    id: string;
    invoice_id: string;
    status: string | null;
    gateway: string | null;
    created_at: string;
    buyer_name: string;
    buyer_email: string;
    buyer_phone: string;
    country: string | null;
    department: string | null;
    city: string | null;
    address: string | null;
    apartment: string | null;
    postal_code: string | null;
    notes: string | null;
    subscribe: boolean | null;
    items: CartItem[];
    subtotal: number;
    shipping: number;
    total: number;
    carrier: string | null;
    tracking_number: string | null;
    tracking_url: string | null;
    shipped_at: string | null;
    shipping_email_sent_at: string | null;
    confirmation_email_sent_at: string | null;
}

/** Pestañas del listado de pedidos y los estados que agrupa cada una. */
export const ORDER_FILTERS = {
    "por-enviar": { label: "Por enviar", statuses: ["APPROVED"] },
    enviados: { label: "Enviados", statuses: ["SHIPPED"] },
    "pago-pendiente": { label: "Pago pendiente", statuses: ["PENDING", "pending"] },
    rechazados: { label: "Rechazados", statuses: ["REJECTED"] },
    todos: { label: "Todos", statuses: null },
} as const;

export type OrderFilter = keyof typeof ORDER_FILTERS;

export const isOrderFilter = (value: string | undefined): value is OrderFilter =>
    !!value && value in ORDER_FILTERS;

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
    APPROVED: { label: "Pagado · por enviar", className: "bg-amber-100 text-amber-800" },
    SHIPPED: { label: "Enviado", className: "bg-green-100 text-green-800" },
    PENDING: { label: "Pago pendiente", className: "bg-gray-100 text-gray-700" },
    REJECTED: { label: "Rechazado", className: "bg-red-100 text-red-700" },
};

/** Etiqueta del estado; los valores antiguos (p. ej. de ePayco) se muestran tal cual. */
export const statusBadge = (status: string | null) =>
    STATUS_LABELS[(status ?? "PENDING").toUpperCase()] ?? {
        label: status ?? "—",
        className: "bg-gray-100 text-gray-700",
    };

export async function getOrders(filter: OrderFilter): Promise<AdminOrder[]> {
    let query = supabaseServer
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(300);

    const { statuses } = ORDER_FILTERS[filter];
    if (statuses) query = query.in("status", [...statuses]);

    const { data, error } = await query;
    if (error) throw error;
    return data as AdminOrder[];
}

export async function getOrderCounts(): Promise<Record<string, number>> {
    const { data, error } = await supabaseServer.from("orders").select("status");
    if (error) throw error;

    const counts: Record<string, number> = {};
    for (const [key, { statuses }] of Object.entries(ORDER_FILTERS)) {
        counts[key] = statuses
            ? data.filter((o) => (statuses as readonly string[]).includes(o.status)).length
            : data.length;
    }
    return counts;
}

export async function getOrder(id: string): Promise<AdminOrder | null> {
    const { data, error } = await supabaseServer.from("orders").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data as AdminOrder | null;
}

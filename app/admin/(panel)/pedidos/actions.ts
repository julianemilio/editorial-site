"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/session";
import { getOrder } from "@/lib/admin/orders";
import { sendMail } from "@/lib/mailer";
import { buildOrderShippedEmail } from "@/lib/emails/orderShipped";
import { supabaseServer } from "@/lib/supabaseServer";

export interface ShipState {
    ok?: boolean;
    message?: string;
    error?: string;
}

const SHIPPABLE = ["APPROVED", "SHIPPED"];

function isHttpUrl(value: string) {
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:";
    } catch {
        return false;
    }
}

async function sendShippedEmail(orderId: string) {
    const order = await getOrder(orderId);
    if (!order?.tracking_number || !order.carrier) throw new Error("El pedido no tiene guía");

    await sendMail({
        to: order.buyer_email,
        ...buildOrderShippedEmail({
            invoiceId: order.invoice_id,
            buyerName: order.buyer_name,
            carrier: order.carrier,
            trackingNumber: order.tracking_number,
            trackingUrl: order.tracking_url,
            address: order.address,
            apartment: order.apartment,
            city: order.city,
            department: order.department,
        }),
    });

    await supabaseServer
        .from("orders")
        .update({ shipping_email_sent_at: new Date().toISOString() })
        .eq("id", orderId);
}

/** Guarda la guía, marca el pedido como enviado y (opcionalmente) avisa al cliente. */
export async function shipOrder(orderId: string, _prev: ShipState, formData: FormData): Promise<ShipState> {
    await requireAdmin();

    const carrier = String(formData.get("carrier") ?? "").trim();
    const trackingNumber = String(formData.get("trackingNumber") ?? "").trim();
    const trackingUrl = String(formData.get("trackingUrl") ?? "").trim();
    const notify = formData.get("notify") === "on";

    if (!carrier || !trackingNumber) return { error: "La transportadora y el número de guía son obligatorios." };
    if (trackingUrl && !isHttpUrl(trackingUrl)) return { error: "El enlace de rastreo debe empezar por https://" };

    const order = await getOrder(orderId);
    if (!order) return { error: "El pedido no existe." };
    if (!SHIPPABLE.includes((order.status ?? "").toUpperCase())) {
        return { error: "Solo se pueden enviar pedidos con el pago aprobado." };
    }

    const { error } = await supabaseServer
        .from("orders")
        .update({
            status: "SHIPPED",
            carrier,
            tracking_number: trackingNumber,
            tracking_url: trackingUrl || null,
            shipped_at: order.shipped_at ?? new Date().toISOString(),
        })
        .eq("id", orderId);

    if (error) {
        console.error("❌ Error guardando la guía:", error);
        return { error: "No se pudo guardar la guía." };
    }

    revalidatePath("/admin/pedidos", "layout");

    if (!notify) return { ok: true, message: "Guía guardada. No se envió correo." };

    try {
        await sendShippedEmail(orderId);
        console.log(`📦 Correo de envío para ${order.invoice_id}`);
        return { ok: true, message: `Guía guardada y correo enviado a ${order.buyer_email}.` };
    } catch (mailError) {
        console.error(`❌ Error enviando correo de envío para ${order.invoice_id}:`, mailError);
        return { error: "La guía se guardó, pero el correo no se pudo enviar. Intenta reenviarlo." };
    } finally {
        revalidatePath("/admin/pedidos", "layout");
    }
}

export async function resendShippedEmail(orderId: string, _prev: ShipState): Promise<ShipState> {
    await requireAdmin();
    try {
        await sendShippedEmail(orderId);
        revalidatePath("/admin/pedidos", "layout");
        return { ok: true, message: "Correo reenviado." };
    } catch (mailError) {
        console.error("❌ Error reenviando correo de envío:", mailError);
        return { error: "No se pudo enviar el correo." };
    }
}

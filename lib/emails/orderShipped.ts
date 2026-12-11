// lib/emails/orderShipped.ts
import { escapeHtml } from "@/lib/emails/orderConfirmation";

export interface ShippedEmailData {
    invoiceId: string;
    buyerName: string;
    carrier: string;
    trackingNumber: string;
    trackingUrl?: string | null;
    address?: string | null;
    apartment?: string | null;
    city?: string | null;
    department?: string | null;
}

export function buildOrderShippedEmail(order: ShippedEmailData) {
    const subject = `Tu pedido ${order.invoiceId} va en camino`;
    const shippingAddress = [order.address, order.apartment, order.city, order.department]
        .filter(Boolean)
        .join(", ");

    const trackingButton = order.trackingUrl
        ? `<p style="text-align:center;margin:0 0 24px;">
          <a href="${escapeHtml(order.trackingUrl)}" style="display:inline-block;background:#171717;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:bold;">Rastrear mi envío</a>
        </p>`
        : "";

    const html = `
<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#f6f6f6;font-family:Arial,Helvetica,sans-serif;color:#171717;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:8px;padding:32px;">
      <tr><td>
        <h1 style="font-size:22px;margin:0 0 16px;">¡Tu pedido va en camino, ${escapeHtml(order.buyerName)}!</h1>
        <p style="margin:0 0 16px;">Entregamos tu pedido <strong>${escapeHtml(order.invoiceId)}</strong> a la transportadora. Con este número de guía puedes seguir el envío:</p>

        <div style="background:#f6f6f6;border-radius:6px;padding:16px;margin:0 0 24px;text-align:center;">
          <div style="font-size:13px;color:#555;">${escapeHtml(order.carrier)} · Número de guía</div>
          <div style="font-size:20px;font-weight:bold;letter-spacing:1px;">${escapeHtml(order.trackingNumber)}</div>
        </div>

        ${trackingButton}

        ${shippingAddress ? `<p style="font-size:14px;margin:0;"><strong>Dirección de envío:</strong> ${escapeHtml(shippingAddress)}</p>` : ""}

        <p style="font-size:13px;color:#555;margin:24px 0 0;">
          Si tienes preguntas, escríbenos a
          <a href="mailto:contacto@conejalibrosilustrados.com" style="color:#171717;">contacto@conejalibrosilustrados.com</a>
          indicando tu número de pedido.
        </p>
        <p style="font-size:13px;color:#555;margin:16px 0 0;">Coneja Editorial</p>
      </td></tr>
    </table>
  </body>
</html>`;

    const text = [
        `¡Tu pedido va en camino, ${order.buyerName}!`,
        "",
        `Entregamos tu pedido ${order.invoiceId} a la transportadora.`,
        "",
        `Transportadora: ${order.carrier}`,
        `Número de guía: ${order.trackingNumber}`,
        order.trackingUrl ? `Rastrear: ${order.trackingUrl}` : "",
        shippingAddress ? `\nDirección de envío: ${shippingAddress}` : "",
        "",
        "Si tienes preguntas, escríbenos a contacto@conejalibrosilustrados.com indicando tu número de pedido.",
        "Coneja Editorial",
    ].join("\n");

    return { subject, html, text };
}

// lib/emails/downloadLink.ts
import { escapeHtml } from "@/lib/emails/orderConfirmation";

export interface DownloadEmailData {
    name: string;
    productTitle: string;
    downloadUrl: string;
    validDays: number;
}

export function buildDownloadLinkEmail(data: DownloadEmailData) {
    const subject = `Tu libro digital: ${data.productTitle}`;

    const html = `
<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#f6f6f6;font-family:Arial,Helvetica,sans-serif;color:#171717;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:8px;padding:32px;">
      <tr><td>
        <h1 style="font-size:22px;margin:0 0 16px;">¡Hola, ${escapeHtml(data.name)}!</h1>
        <p style="margin:0 0 24px;">Gracias por tu interés en <strong>${escapeHtml(data.productTitle)}</strong>. Aquí está tu libro digital en PDF:</p>

        <p style="text-align:center;margin:0 0 24px;">
          <a href="${escapeHtml(data.downloadUrl)}" style="display:inline-block;background:#171717;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:bold;">Descargar el PDF</a>
        </p>

        <p style="font-size:13px;color:#555;margin:0 0 8px;">
          El enlace funciona durante ${data.validDays} días. Si el botón no abre, copia esta dirección en tu navegador:
        </p>
        <p style="font-size:12px;color:#555;word-break:break-all;margin:0 0 24px;">${escapeHtml(data.downloadUrl)}</p>

        <p style="font-size:13px;color:#555;margin:0;">
          ¿Preguntas? Escríbenos a
          <a href="mailto:contacto@conejalibrosilustrados.com" style="color:#171717;">contacto@conejalibrosilustrados.com</a>.
        </p>
        <p style="font-size:13px;color:#555;margin:16px 0 0;">Coneja Editorial</p>
      </td></tr>
    </table>
  </body>
</html>`;

    const text = [
        `¡Hola, ${data.name}!`,
        "",
        `Gracias por tu interés en ${data.productTitle}. Descarga tu libro digital en PDF aquí:`,
        data.downloadUrl,
        "",
        `El enlace funciona durante ${data.validDays} días.`,
        "",
        "¿Preguntas? Escríbenos a contacto@conejalibrosilustrados.com.",
        "Coneja Editorial",
    ].join("\n");

    return { subject, html, text };
}

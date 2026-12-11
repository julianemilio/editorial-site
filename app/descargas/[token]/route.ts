import { NextResponse } from "next/server";
import { isDownloadToken, resolveDownload } from "@/lib/downloads";

export const dynamic = "force-dynamic";

/** Enlace personal del correo: redirige a una URL firmada del PDF (dura 60 s). */
export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    const expired = new URL("/descargas/enlace-vencido", request.url);

    if (!isDownloadToken(token)) return NextResponse.redirect(expired);

    try {
        const url = await resolveDownload(token);
        return NextResponse.redirect(url ?? expired);
    } catch (err) {
        console.error("❌ Error entregando descarga:", err);
        return new NextResponse("No pudimos preparar la descarga. Intenta de nuevo en unos minutos.", { status: 500 });
    }
}

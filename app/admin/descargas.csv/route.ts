import { NextResponse } from "next/server";
import { getDownloadRequests } from "@/lib/admin/downloads";
import { getAdminEmail } from "@/lib/admin/session";

export const dynamic = "force-dynamic";

/** Celda CSV segura: comillas escapadas y sin fórmulas de Excel (=, +, -, @). */
const cell = (value: string | number | boolean | null) => {
    let s = value === null ? "" : String(value);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
};

export async function GET() {
    if (!(await getAdminEmail())) return new NextResponse("No autorizado", { status: 401 });

    const rows = await getDownloadRequests();
    const header = ["fecha", "nombre", "correo", "libro", "acepta_novedades", "descargas", "autorizacion_datos"];
    const lines = rows.map((r) =>
        [r.created_at, r.name, r.email, r.product_title, r.newsletter ? "si" : "no", r.downloads, r.consent_at]
            .map(cell)
            .join(",")
    );
    // BOM para que Excel abra bien las tildes.
    const csv = "﻿" + [header.join(","), ...lines].join("\r\n");
    const date = new Date().toISOString().slice(0, 10);

    return new NextResponse(csv, {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="descargas-coneja-${date}.csv"`,
            "Cache-Control": "no-store",
        },
    });
}

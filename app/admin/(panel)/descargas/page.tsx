import { getDownloadRequests, getDownloadStats } from "@/lib/admin/downloads";
import { requireAdmin } from "@/lib/admin/session";
import { formatDateTime } from "@/lib/format";

const PAGE_SIZE = 200;

export default async function DownloadsPage() {
  await requireAdmin();
  const [requests, stats] = await Promise.all([getDownloadRequests(PAGE_SIZE), getDownloadStats()]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <h1 className="text-2xl font-semibold">Descargas gratuitas</h1>
        <a href="/admin/descargas.csv" className="border rounded-md px-4 py-2 text-sm bg-white hover:bg-gray-100">
          Descargar contactos (CSV)
        </a>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6 max-w-xl">
        <Stat label="Solicitudes" value={stats.requests} />
        <Stat label="Personas" value={stats.people} />
        <Stat label="Aceptan novedades" value={stats.newsletter} />
      </div>

      {requests.length === 0 ? (
        <p className="bg-white border rounded-lg p-8 text-center text-gray-500">Todavía nadie ha pedido un libro digital.</p>
      ) : (
        <div className="bg-white border rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Correo</th>
                <th className="px-4 py-3 font-medium">Libro</th>
                <th className="px-4 py-3 font-medium">Novedades</th>
                <th className="px-4 py-3 font-medium text-right">Descargas</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(r.created_at)}</td>
                  <td className="px-4 py-3">{r.name}</td>
                  <td className="px-4 py-3">
                    <a href={`mailto:${r.email}`} className="hover:underline">{r.email}</a>
                  </td>
                  <td className="px-4 py-3">{r.product_title}</td>
                  <td className="px-4 py-3">{r.newsletter ? "Sí" : "No"}</td>
                  <td className="px-4 py-3 text-right" title={r.last_downloaded_at ? `Última: ${formatDateTime(r.last_downloaded_at)}` : "Aún no abre el enlace"}>
                    {r.downloads}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {requests.length === PAGE_SIZE && (
            <p className="px-4 py-3 text-xs text-gray-500 border-t">
              Se muestran las {PAGE_SIZE} más recientes; el CSV las incluye todas.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white border rounded-lg p-4">
      <div className="text-2xl font-semibold">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}

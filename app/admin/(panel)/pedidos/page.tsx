import Link from "next/link";
import StatusBadge from "@/components/admin/StatusBadge";
import { ORDER_FILTERS, getOrderCounts, getOrders, isOrderFilter } from "@/lib/admin/orders";
import { requireAdmin } from "@/lib/admin/session";
import { formatCOP, formatDateTime } from "@/lib/format";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  await requireAdmin();
  const { estado } = await searchParams;
  const filter = isOrderFilter(estado) ? estado : "por-enviar";
  const [orders, counts] = await Promise.all([getOrders(filter), getOrderCounts()]);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Pedidos</h1>

      <nav className="flex flex-wrap gap-2 mb-6">
        {Object.entries(ORDER_FILTERS).map(([key, { label }]) => (
          <Link
            key={key}
            href={`/admin/pedidos?estado=${key}`}
            className={`rounded-full border px-4 py-1.5 text-sm ${
              key === filter ? "bg-black text-white border-black" : "bg-white hover:bg-gray-100"
            }`}
          >
            {label} <span className="opacity-60">({counts[key] ?? 0})</span>
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <p className="bg-white border rounded-lg p-8 text-center text-gray-500">No hay pedidos en esta lista.</p>
      ) : (
        <div className="bg-white border rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Pedido</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Ciudad</th>
                <th className="px-4 py-3 font-medium text-right">Total</th>
                <th className="px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(o.created_at)}</td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/pedidos/${o.id}`} className="font-medium underline-offset-2 hover:underline">
                      {o.invoice_id}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{o.buyer_name}</td>
                  <td className="px-4 py-3">{o.city}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">$ {formatCOP(o.total)}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import StatusBadge from "@/components/admin/StatusBadge";
import { getOrder } from "@/lib/admin/orders";
import { requireAdmin } from "@/lib/admin/session";
import { formatCOP, formatDateTime } from "@/lib/format";
import ShippingForm from "./ShippingForm";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = UUID_RE.test(id) ? await getOrder(id) : null;
  if (!order) notFound();

  const status = (order.status ?? "").toUpperCase();
  const canShip = status === "APPROVED" || status === "SHIPPED";

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/pedidos" className="text-sm text-gray-500 hover:underline">← Pedidos</Link>
        <div className="flex flex-wrap items-center gap-3 mt-2">
          <h1 className="text-2xl font-semibold">{order.invoice_id}</h1>
          <StatusBadge status={order.status} />
        </div>
        <p className="text-sm text-gray-500 mt-1">
          {formatDateTime(order.created_at)}
          {order.gateway && ` · Pago con ${order.gateway}`}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 bg-white border rounded-lg p-5">
          <h2 className="font-semibold mb-3">Productos</h2>
          <div className="divide-y">
            {order.items.map((item, i) => (
              <div key={`${item.id}-${i}`} className="flex items-center gap-4 py-3">
                {item.image && (
                  <img src={item.image} alt="" className="w-12 h-16 object-cover rounded border" />
                )}
                <div className="flex-1">
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-gray-500">
                    {item.quantity} × $ {formatCOP(item.price)}
                  </p>
                </div>
                <p className="font-medium">$ {formatCOP(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>$ {formatCOP(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Envío</dt><dd>$ {formatCOP(order.shipping)}</dd></div>
            <div className="flex justify-between font-semibold border-t pt-2"><dt>Total</dt><dd>$ {formatCOP(order.total)} COP</dd></div>
          </dl>
        </section>

        <section className="bg-white border rounded-lg p-5 space-y-4 text-sm">
          <div>
            <h2 className="font-semibold mb-2">Cliente</h2>
            <p>{order.buyer_name}</p>
            <p><a href={`mailto:${order.buyer_email}`} className="underline">{order.buyer_email}</a></p>
            <p><a href={`tel:${order.buyer_phone}`} className="underline">{order.buyer_phone}</a></p>
            {order.subscribe && <p className="text-gray-500 mt-1">Suscrito al boletín</p>}
          </div>
          <div>
            <h2 className="font-semibold mb-2">Dirección de envío</h2>
            <p>{order.address}</p>
            {order.apartment && <p>{order.apartment}</p>}
            <p>{[order.city, order.department].filter(Boolean).join(", ")}</p>
            <p>{[order.country, order.postal_code].filter(Boolean).join(" · ")}</p>
          </div>
          {order.notes && (
            <div>
              <h2 className="font-semibold mb-2">Notas del cliente</h2>
              <p className="whitespace-pre-line bg-amber-50 border border-amber-200 rounded p-2">{order.notes}</p>
            </div>
          )}
        </section>
      </div>

      <section className="bg-white border rounded-lg p-5">
        <h2 className="font-semibold mb-1">Envío</h2>
        {order.shipped_at && (
          <p className="text-sm text-gray-500 mb-3">
            Enviado el {formatDateTime(order.shipped_at)}
            {order.shipping_email_sent_at
              ? ` · Correo enviado el ${formatDateTime(order.shipping_email_sent_at)}`
              : " · El cliente aún no recibió el correo con la guía"}
          </p>
        )}
        {canShip ? (
          <ShippingForm
            orderId={order.id}
            shipped={status === "SHIPPED"}
            emailSent={!!order.shipping_email_sent_at}
            defaults={{
              carrier: order.carrier ?? "",
              trackingNumber: order.tracking_number ?? "",
              trackingUrl: order.tracking_url ?? "",
            }}
          />
        ) : (
          <p className="text-sm text-gray-500">
            Este pedido no tiene el pago aprobado, por eso no se puede marcar como enviado.
          </p>
        )}
      </section>
    </div>
  );
}

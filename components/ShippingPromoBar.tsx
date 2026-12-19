import { ReactNode } from "react";
import { formatCOP } from "@/lib/format";
import { ShippingSettings } from "@/lib/shipping";

const FREE = <strong>GRATIS</strong>;

function promoMessage({ caliCost, nationalCost, freeFrom }: ShippingSettings): ReactNode {
  const minimum = freeFrom !== null && <strong>$ {formatCOP(freeFrom)}</strong>;

  if (caliCost === 0 && nationalCost === 0) {
    return <><strong>¡Promoción!</strong> Envío {FREE} en todos los pedidos</>;
  }
  if (caliCost === 0) {
    return <>Envío {FREE} a Cali{minimum && <> · Resto del país: {FREE} desde {minimum}</>}</>;
  }
  if (nationalCost === 0) {
    return <>Envío {FREE} fuera de Cali{minimum && <> · En Cali: {FREE} desde {minimum}</>}</>;
  }
  return minimum ? <>Envío {FREE} en compras desde {minimum}</> : null;
}

/** Barra superior de envío gratis; no muestra nada si no hay promoción configurada. */
export default function ShippingPromoBar({ settings }: { settings: ShippingSettings }) {
  const message = promoMessage(settings);
  if (!message) return null;

  return (
    <p className="bg-brand-black text-white text-center text-[13px] md:text-[15px] leading-snug px-4 py-2">
      {message}
    </p>
  );
}

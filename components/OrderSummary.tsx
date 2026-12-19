"use client";

import { useState } from "react";
import { CartItem, BillingFormData, CreateOrderRequest, CreateOrderResponse } from "@/types/order";
import { formatCOP } from "@/lib/format";
import BoldCheckoutButton from "@/components/BoldCheckoutButton";

interface OrderSummaryProps {
  items: CartItem[];
  total: number;
  /** null = por calcular (falta la ciudad). */
  shipping: number | null;
  isFormValid: boolean;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  billingData: BillingFormData;
}

export default function OrderSummary({
  items,
  total,
  shipping,
  isFormValid,
  buyerName,
  buyerEmail,
  buyerPhone,
  billingData,
}: OrderSummaryProps) {
  const totalWithShipping = total + (shipping ?? 0);
  const [loading, setLoading] = useState(false);

  const handleBeforePayment = async (): Promise<{
    ok: boolean;
    invoiceId?: string;
    integrity?: string;
    amount?: number;
  }> => {
    try {
      setLoading(true);

      const payload: CreateOrderRequest = {
        ...billingData,
        buyerName,
        buyerEmail,
        buyerPhone,
        items: items.map(({ id, quantity }) => ({ id, quantity })),
      };

      // 🧾 Guardar pedido: el servidor recalcula precios y firma el total para Bold
      const response = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data: CreateOrderResponse = await response.json();

      if (!response.ok || !data.ok || !data.invoiceId || !data.integrity) {
        console.error("❌ Error creando el pedido:", data);
        alert(data.error ?? "No se pudo preparar el pago.");
        return { ok: false };
      }

      console.log("🧾 Pedido guardado con:", data.invoiceId);
      return { ok: true, invoiceId: data.invoiceId, integrity: data.integrity, amount: data.total };
    } catch (err) {
      console.error("❌ Error en beforePayment:", err);
      alert("No se pudo preparar el pago.");
      return { ok: false };
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border rounded-md p-4 bg-gray-50">
      <h2 className="text-xl font-semibold mb-4">Tu pedido</h2>

      <div className="divide-y">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between items-center py-2">
            <span>
              {item.title} × {item.quantity}
            </span>
            <span>$ {formatCOP(item.price * item.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between mt-4 text-sm">
        <span>Subtotal</span>
        <span>$ {formatCOP(total)}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span>Envío</span>
        <span>{shipping === null ? "Por calcular" : shipping === 0 ? "Gratis" : `$ ${formatCOP(shipping)}`}</span>
      </div>
      <div className="flex justify-between font-semibold border-t pt-2 mt-2">
        <span>Total</span>
        <span>$ {formatCOP(totalWithShipping)}</span>
      </div>

      <div className="mt-6">
        {isFormValid ? (
          <BoldCheckoutButton
            invoiceId="temp"
            title="Compra Coneja Editorial"
            description="Pago de pedido Coneja Editorial"
            amount={totalWithShipping}
            buyerName={buyerName}
            buyerEmail={buyerEmail}
            buyerPhone={buyerPhone}
            beforePayment={handleBeforePayment}
          />
        ) : (
          <button
            disabled
            className="w-full bg-gray-300 text-gray-500 py-3 rounded-md font-semibold cursor-not-allowed"
          >
            Complete los datos para pagar
          </button>
        )}
      </div>

      {loading && (
        <p className="text-center text-sm text-gray-500 mt-3 animate-pulse">
          Guardando pedido...
        </p>
      )}
    </div>
  );
}

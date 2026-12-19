"use client";

import { createContext, useContext, ReactNode } from "react";
import { ShippingSettings, shippingCost } from "@/lib/shipping";

const ShippingContext = createContext<ShippingSettings | null>(null);

export const ShippingProvider = ({
  settings,
  children,
}: {
  settings: ShippingSettings | null;
  children: ReactNode;
}) => <ShippingContext.Provider value={settings}>{children}</ShippingContext.Provider>;

/** Costo estimado para mostrar; null = por calcular. El cobro lo calcula /api/orders/create. */
export function useShippingCost(subtotal: number, city = ""): number | null {
  const settings = useContext(ShippingContext);
  return settings ? shippingCost(city, subtotal, settings) : null;
}

import { ReactNode } from "react";
import Script from "next/script";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ShippingPromoBar from "@/components/ShippingPromoBar";
import { CartProvider } from "@/context/CartContext";
import { ShippingProvider } from "@/context/ShippingContext";
import { getStoreShippingSettings } from "@/lib/shippingSettings";

// Tarifas de envío y promoción: se refrescan cada minuto en toda la tienda.
export const revalidate = 60;

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const shipping = await getStoreShippingSettings();

  return (
    <>
      {/* 🟣 SDK global de Bold para botones embebidos */}
      <Script
        src="https://checkout.bold.co/library/boldPaymentButton.js"
        strategy="afterInteractive"
      />
      <CartProvider>
        <ShippingProvider settings={shipping}>
          <Header promo={shipping && <ShippingPromoBar settings={shipping} />} />
          <main className="flex-1">{children}</main>
          <Footer />
        </ShippingProvider>
      </CartProvider>
    </>
  );
}

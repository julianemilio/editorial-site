import "@/app/globals.css";
import type { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Coneja Libros Ilustrados",
  description: "Editorial independiente — libros ilustrados y relatos oníricos."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="flex flex-col min-h-screen bg-white text-[#171717]">{children}</body>
    </html>
  );
}

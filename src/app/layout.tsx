import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { CartProvider } from "@/components/cart-context";
import { STORE_NAME } from "@/lib/config";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: `${STORE_NAME} · Entrega inmediata y encargos SHEIN / Temu`,
  description: "Compra productos de entrega inmediata o cotiza tu encargo de SHEIN y Temu en segundos.",
  openGraph: {
    title: STORE_NAME,
    description: "Entrega inmediata y encargos SHEIN / Temu. Pide por WhatsApp.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={geistSans.variable}>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}

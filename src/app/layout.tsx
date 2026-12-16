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

const DESCRIPTION =
  "Ropa, accesorios, hogar y tecnología con entrega inmediata en Metapán y Santa Ana, envíos a todo El Salvador y encargos personalizados de SHEIN y Temu.";

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: { default: `${STORE_NAME} · Entrega inmediata y encargos SHEIN / Temu`, template: `%s · ${STORE_NAME}` },
  description: DESCRIPTION,
  applicationName: STORE_NAME,
  openGraph: {
    type: "website",
    locale: "es_SV",
    siteName: STORE_NAME,
    title: `${STORE_NAME} · Ropa, accesorios y más`,
    description: DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${STORE_NAME} · Ropa, accesorios y más`,
    description: DESCRIPTION,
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

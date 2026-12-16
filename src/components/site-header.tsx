"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calculator, PackageSearch, ShoppingBag, Store } from "lucide-react";
import { STORE_NAME } from "@/lib/config";
import { useCart } from "./cart-context";

const NAV = [
  { href: "/", label: "Tienda", icon: Store },
  { href: "/cotizar", label: "Cotizar mi pedido", short: "Cotizar", icon: Calculator },
  { href: "/seguimiento", label: "Mi pedido", icon: PackageSearch },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { count, setOpen } = useCart();
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-100 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-rose-500 to-orange-400 text-sm font-bold text-white">
            {STORE_NAME.charAt(0).toUpperCase()}
          </span>
          <span className="text-base font-semibold tracking-tight">{STORE_NAME}</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                pathname === n.href ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <button
          onClick={() => setOpen(true)}
          aria-label="Abrir carrito"
          className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-neutral-100"
        >
          <ShoppingBag className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-semibold text-white">
              {count}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-3">
        {NAV.map((n) => {
          const active = pathname === n.href;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${
                active ? "text-neutral-900" : "text-neutral-400"
              }`}
            >
              <n.icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
              {n.short ?? n.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

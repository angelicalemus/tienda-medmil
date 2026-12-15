import Link from "next/link";
import { ClipboardList, ExternalLink, LogOut, Package, Settings2 } from "lucide-react";
import { logout } from "@/app/actions/admin";
import { OrdersBoard } from "@/components/admin/orders-board";
import { ProductsAdmin } from "@/components/admin/products-admin";
import { RatesForm } from "@/components/admin/rates-form";
import { STORE_NAME } from "@/lib/config";
import { getOrders, getProducts, getRates, usingMockData } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administración", robots: { index: false } };

const TABS = [
  { id: "pedidos", label: "Pedidos", icon: ClipboardList },
  { id: "catalogo", label: "Catálogo", icon: Package },
  { id: "tarifas", label: "Tarifas", icon: Settings2 },
] as const;

export default async function AdminPage({ searchParams }: { searchParams: { tab?: string } }) {
  const tab = TABS.some((t) => t.id === searchParams.tab) ? searchParams.tab! : "pedidos";

  return (
    <div className="min-h-dvh bg-neutral-50">
      <header className="sticky top-0 z-30 border-b border-neutral-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <div>
            <p className="text-sm font-semibold leading-tight">{STORE_NAME}</p>
            <p className="text-[11px] leading-tight text-neutral-500">Panel de administración</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="btn-ghost">
              <ExternalLink className="h-3.5 w-3.5" /> Ver tienda
            </Link>
            <form action={logout}>
              <button className="btn-ghost" aria-label="Cerrar sesión">
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 px-4 pb-2">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={`/admin?tab=${t.id}`}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm font-medium transition sm:flex-none sm:px-5 ${
                tab === t.id ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5">
        {usingMockData() && (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <strong>Modo demo:</strong> estás viendo datos de prueba. Los cambios se pierden al reiniciar el servidor. Configura Supabase para guardar todo de forma permanente.
          </div>
        )}
        {tab === "pedidos" && <OrdersBoard orders={await getOrders()} />}
        {tab === "catalogo" && <ProductsAdmin products={await getProducts()} />}
        {tab === "tarifas" && <RatesForm rates={await getRates()} />}
      </main>
    </div>
  );
}

import Link from "next/link";
import { ClipboardList, ExternalLink, LogOut, Package, Settings2, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle, NoiseOverlay, StatCard, StatGrid, WaveBackground } from "@caeher/meridian-ui";
import { BrandLogo } from "@/components/brand-logo";
import { STORE_WAVE } from "@/components/fx-hero";
import { logout } from "@/app/actions/admin";
import { OrdersBoard } from "@/components/admin/orders-board";
import { ProductsAdmin } from "@/components/admin/products-admin";
import { RatesForm } from "@/components/admin/rates-form";
import { SettingsForm } from "@/components/admin/settings-form";
import { formatUSD, orderGrandTotal, STORE_NAME } from "@/lib/config";
import { getOrders, getProducts, getRates, getSettings, usingMockData } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administración", robots: { index: false } };

const TABS = [
  { id: "pedidos", label: "Pedidos", icon: ClipboardList },
  { id: "catalogo", label: "Catálogo", icon: Package },
  { id: "ajustes", label: "Ajustes", icon: Settings2 },
] as const;

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab: raw } = await searchParams;
  const requested = raw === "tarifas" ? "ajustes" : raw;
  const tab = TABS.some((t) => t.id === requested) ? requested! : "pedidos";
  const [orders, products] = await Promise.all([getOrders(), getProducts()]);
  const confirmed = orders.filter((o) => o.status !== "pendiente");
  const sold = confirmed.reduce((acc, o) => acc + orderGrandTotal(o), 0);
  const receivable = confirmed.reduce((acc, o) => acc + Math.max(o.balance, 0), 0);
  const active = orders.filter((o) => o.status !== "entregado").length;
  const inStock = products.filter((p) => !p.is_sold_out && p.stock > 0);
  const units = inStock.reduce((acc, p) => acc + p.stock, 0);

  return (
    <div className="min-h-dvh bg-neutral-50">
      <header className="fx-surface sticky top-0 z-30 overflow-hidden border-b border-white/10 bg-neutral-950 text-white">
        <WaveBackground colors={STORE_WAVE} intensity={0.35} speed={0.15} edges="top" layer="under" />
        <NoiseOverlay layer="under" opacity={0.2} />
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={36} className="rounded-full ring-1 ring-white/20" />
            <div>
            <p className="text-sm font-semibold leading-tight">{STORE_NAME}</p>
            <p className="text-[11px] leading-tight text-white/60">Panel de administración</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="btn-ghost border-white/20 text-white hover:bg-white/10">
              <ExternalLink className="h-3.5 w-3.5" /> Ver tienda
            </Link>
            <form action={logout}>
              <button className="btn-ghost border-white/20 text-white hover:bg-white/10" aria-label="Cerrar sesión">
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
                tab === t.id ? "bg-white text-neutral-900" : "text-white/70 hover:bg-white/10"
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
          <Alert variant="warning" className="mb-4 rounded-2xl">
            <TriangleAlert />
            <AlertTitle>Modo demo</AlertTitle>
            <AlertDescription>Estás viendo datos de prueba. Los cambios se pierden al reiniciar el servidor. Configura Supabase para guardar todo de forma permanente.</AlertDescription>
          </Alert>
        )}
        <StatGrid className="mb-5 grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          <StatCard className="rounded-2xl p-3 sm:p-4" label="Total vendido" value={<span className="text-lg sm:text-2xl">{formatUSD(sold)}</span>} sub={`${confirmed.length} pedidos confirmados`} />
          <StatCard className="rounded-2xl p-3 sm:p-4" label="Total por cobrar" value={<span className="text-lg text-rose-600 sm:text-2xl">{formatUSD(receivable)}</span>} sub="Saldos pendientes" />
          <StatCard className="rounded-2xl p-3 sm:p-4" label="Pedidos activos" value={<span className="text-lg sm:text-2xl">{active}</span>} sub="Sin entregar" />
          <StatCard className="rounded-2xl p-3 sm:p-4" label="Productos en stock" value={<span className="text-lg text-emerald-600 sm:text-2xl">{inStock.length}</span>} sub={`${units} unidades`} />
        </StatGrid>
        {tab === "pedidos" && <OrdersBoard orders={orders} />}
        {tab === "catalogo" && <ProductsAdmin products={products} />}
        {tab === "ajustes" && (
          <div className="grid gap-5 lg:grid-cols-2">
            <SettingsForm settings={await getSettings()} />
            <RatesForm rates={await getRates()} />
          </div>
        )}
      </main>
    </div>
  );
}

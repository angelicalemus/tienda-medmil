import Link from "next/link";
import { ArrowDown, Calculator, MessageCircle, PackageCheck, PackageSearch, ShoppingBag, Wallet, Zap } from "lucide-react";
import { Button } from "@caeher/meridian-ui";
import { Catalog } from "@/components/catalog";
import { DeliverySection } from "@/components/delivery-info";
import { BrandLogo } from "@/components/brand-logo";
import { FxHero } from "@/components/fx-hero";
import { STORE_NAME } from "@/lib/config";
import { getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

const PERKS = [
  { icon: Zap, title: "Entrega inmediata", text: "Productos en existencia, listos hoy" },
  { icon: ShoppingBag, title: "Encargos SHEIN y Temu", text: "Te lo pedimos y te lo traemos" },
  { icon: MessageCircle, title: "Pides por WhatsApp", text: "Atención directa y personal" },
];

const STEPS = [
  { icon: Calculator, title: "Cotiza", text: "Pega el enlace de SHEIN o Temu y conoce tu precio final al instante." },
  { icon: Wallet, title: "Aparta con anticipo", text: "Confirmamos por WhatsApp y entra al próximo pedido." },
  { icon: PackageCheck, title: "Sigue tu pedido", text: "Rastréalo con tu código MED o tu teléfono: confirmado, en camino y listo para entrega." },
];

export default async function HomePage() {
  const products = await getProducts();
  const available = products.filter((p) => !p.is_sold_out && p.stock > 0).length;
  return (
    <>
      <FxHero
        eyebrow={STORE_NAME}
        media={<BrandLogo size={176} priority className="w-28 rounded-2xl shadow-xl shadow-black/40 ring-1 ring-white/20 sm:w-44 sm:rounded-3xl" />}
        title="Lo que te gusta, listo para ti o pedido a tu medida"
        description="Ropa, accesorios, hogar y tecnología con entrega inmediata, más pedidos personalizados de SHEIN y Temu."
      >
        <Button asChild variant="inverse" className="h-11 rounded-full bg-white px-5 text-neutral-900 hover:bg-white/90">
          <a href="#catalogo">
            <ArrowDown className="h-4 w-4" /> Ver catálogo
          </a>
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-full border-white/30 bg-white/10 px-5 text-white backdrop-blur hover:bg-white/20 hover:text-white">
          <Link href="/cotizar">
            <Calculator className="h-4 w-4" /> Cotizar SHEIN / Temu
          </Link>
        </Button>
      </FxHero>

      <ul className="no-scrollbar -mx-4 mt-3 flex snap-x gap-2 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
        {PERKS.map((p) => (
          <li key={p.title} className="flex min-w-[78%] snap-start items-center gap-3 rounded-2xl bg-neutral-50 p-3 ring-1 ring-neutral-100 sm:min-w-0">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-sky-600 shadow-sm">
              <p.icon className="h-5 w-5" />
            </span>
            <span>
              <b className="block text-sm font-semibold">{p.title}</b>
              <span className="text-xs text-neutral-500">{p.text}</span>
            </span>
          </li>
        ))}
      </ul>

      <section id="catalogo" className="mt-8 scroll-mt-16">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-600">Catálogo</p>
            <h2 className="text-xl font-semibold tracking-tight">Entrega inmediata</h2>
          </div>
          <span className="text-xs text-neutral-500">{available} disponibles</span>
        </div>
        <Catalog products={products} />
      </section>

      <DeliverySection />

      <section className="mt-12 rounded-3xl bg-neutral-50 p-5 ring-1 ring-neutral-100 sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-600">Encargos SHEIN / Temu</p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight">¿Cómo funcionan?</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-3">
              <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-neutral-900 shadow-sm ring-1 ring-neutral-100">
                <s.icon className="h-5 w-5" />
                <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 text-[10px] font-bold text-white">
                  {i + 1}
                </span>
              </span>
              <span>
                <b className="block text-sm font-semibold">{s.title}</b>
                <span className="text-sm text-neutral-500">{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-6 grid gap-2 sm:flex">
          <Link href="/cotizar" className="btn-primary">
            <Calculator className="h-4 w-4" /> Cotizar mi pedido
          </Link>
          <Link href="/seguimiento" className="btn-primary bg-white text-neutral-900 ring-1 ring-neutral-200">
            <PackageSearch className="h-4 w-4" /> Rastrea tu pedido
          </Link>
        </div>
      </section>
    </>
  );
}

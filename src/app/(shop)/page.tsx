import { Catalog } from "@/components/catalog";
import { getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getProducts();
  return (
    <>
      <section className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-500">Entrega inmediata</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Lo tenemos listo para ti</h1>
        <p className="mt-1 text-sm text-neutral-500">Elige, agrega al carrito y haz tu pedido por WhatsApp.</p>
      </section>
      <Catalog products={products} />
    </>
  );
}

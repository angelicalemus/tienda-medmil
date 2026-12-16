import Link from "next/link";
import { Calculator } from "lucide-react";
import { Button } from "@caeher/meridian-ui";
import { Catalog } from "@/components/catalog";
import { FxHero } from "@/components/fx-hero";
import { getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getProducts();
  return (
    <>
      <FxHero
        className="mb-4"
        eyebrow="Entrega inmediata"
        title="Lo tenemos listo para ti"
        description="Elige, agrega al carrito y haz tu pedido por WhatsApp."
      >
        <Button asChild variant="inverse" className="h-10 rounded-full bg-white px-4 text-neutral-900 hover:bg-white/90">
          <Link href="/cotizar">
            <Calculator className="h-4 w-4" /> Cotizar SHEIN / Temu
          </Link>
        </Button>
      </FxHero>
      <Catalog products={products} />
    </>
  );
}

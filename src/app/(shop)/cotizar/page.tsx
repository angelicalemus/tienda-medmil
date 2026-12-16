import { FxHero } from "@/components/fx-hero";
import { QuoteForm } from "@/components/quote-form";
import { getRates } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = { title: "Cotizar mi pedido SHEIN / Temu" };

export default async function QuotePage() {
  const rates = await getRates();
  return (
    <div className="mx-auto max-w-lg">
      <FxHero
        className="mb-6"
        eyebrow="Encargos SHEIN / Temu"
        title="Cotizar mi pedido"
        description="Pega el enlace, ingresa el precio que ves en la app y conoce tu precio final al instante."
      />
      <QuoteForm rates={rates} />
    </div>
  );
}

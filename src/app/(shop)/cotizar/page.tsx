import { QuoteForm } from "@/components/quote-form";
import { getRates } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = { title: "Cotizar mi pedido SHEIN / Temu" };

export default async function QuotePage() {
  const rates = await getRates();
  return (
    <div className="mx-auto max-w-lg">
      <section className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-500">Encargos</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Cotizar mi pedido</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Pega el enlace de SHEIN o Temu, ingresa el precio que ves en la app y conoce tu precio final al instante.
        </p>
      </section>
      <QuoteForm rates={rates} />
    </div>
  );
}

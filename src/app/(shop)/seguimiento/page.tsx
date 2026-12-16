import Link from "next/link";
import { Check, MessageCircle, PackageSearch, SearchX } from "lucide-react";
import { FxHero } from "@/components/fx-hero";
import { formatOrderDate, formatUSD, ORDER_STATUSES, statusMeta, STORE_NAME, whatsappUrl } from "@/lib/config";
import { findOrderByCode, getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = { title: "Estado de mi pedido" };

const normalizeCode = (raw?: string) => (raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);

export default async function TrackingPage({ searchParams }: { searchParams: Promise<{ codigo?: string }> }) {
  const code = normalizeCode((await searchParams).codigo);
  const [settings, order] = await Promise.all([
    getSettings(),
    code.length === 6 ? findOrderByCode(code).catch(() => null) : Promise.resolve(null),
  ]);
  const nextOrder = formatOrderDate(settings.next_order_date);
  const help = whatsappUrl(`¡Hola ${STORE_NAME}! Tengo una consulta sobre mi pedido${code ? ` (código ${code})` : ""}.`, settings.whatsapp_number);

  return (
    <div className="mx-auto max-w-lg">
      <FxHero
        className="mb-6"
        eyebrow="Seguimiento"
        title="¿Dónde está mi pedido?"
        description="Escribe el código de 6 letras que te enviamos por WhatsApp al confirmar tu encargo."
      />

      <form method="get" className="flex gap-2">
        <input
          name="codigo"
          defaultValue={code}
          placeholder="Ej. K7M2QA"
          maxLength={6}
          autoCapitalize="characters"
          autoComplete="off"
          aria-label="Código de seguimiento"
          className="input h-12 flex-1 text-center font-mono text-lg uppercase tracking-[0.3em] placeholder:tracking-normal"
        />
        <button className="btn-primary h-12 shrink-0">
          <PackageSearch className="h-4 w-4" /> Buscar
        </button>
      </form>

      {code && !order && (
        <div className="mt-6 rounded-3xl bg-neutral-50 p-6 text-center ring-1 ring-neutral-100">
          <SearchX className="mx-auto h-8 w-8 text-neutral-400" />
          <p className="mt-2 text-sm font-medium">No encontramos un pedido con el código {code}</p>
          <p className="mt-1 text-xs text-neutral-500">Revisa que esté bien escrito o escríbenos.</p>
        </div>
      )}

      {order && (
        <article className="mt-6 overflow-hidden rounded-3xl bg-white ring-1 ring-neutral-200">
          <header className="flex items-start justify-between gap-3 border-b border-neutral-100 p-5">
            <div>
              <p className="text-xs text-neutral-500">Pedido {order.tracking_code}</p>
              <h2 className="text-lg font-semibold">Hola, {order.customer_name.split(" ")[0]}</h2>
              <p className="text-xs text-neutral-500">
                {order.platform}
                {order.cycle ? ` · ${order.cycle}` : ""}
              </p>
            </div>
            <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${statusMeta(order.status).className}`}>
              {statusMeta(order.status).label}
            </span>
          </header>

          <ol className="p-5">
            {ORDER_STATUSES.map((s, i) => {
              const current = ORDER_STATUSES.findIndex((x) => x.value === order.status);
              const done = i <= current;
              return (
                <li key={s.value} className="relative flex gap-3 pb-5 last:pb-0">
                  {i < ORDER_STATUSES.length - 1 && (
                    <span className={`absolute left-[11px] top-6 h-[calc(100%-1.25rem)] w-0.5 ${i < current ? "bg-emerald-500" : "bg-neutral-200"}`} />
                  )}
                  <span
                    className={`relative grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                      done ? "bg-emerald-500 text-white" : "bg-neutral-100 text-neutral-400 ring-1 ring-neutral-200"
                    } ${i === current ? "ring-4 ring-emerald-100" : ""}`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <span className="text-[10px] font-bold">{i + 1}</span>}
                  </span>
                  <span className={`pt-0.5 text-sm ${i === current ? "font-semibold text-neutral-900" : done ? "text-neutral-700" : "text-neutral-400"}`}>
                    {s.label}
                  </span>
                </li>
              );
            })}
          </ol>

          <dl className="grid grid-cols-3 border-t border-neutral-100 text-center">
            <div className="p-4">
              <dt className="text-[11px] text-neutral-500">Total</dt>
              <dd className="text-sm font-semibold">{formatUSD(order.total)}</dd>
            </div>
            <div className="border-x border-neutral-100 p-4">
              <dt className="text-[11px] text-neutral-500">Abonado</dt>
              <dd className="text-sm font-semibold text-emerald-600">{formatUSD(order.deposit)}</dd>
            </div>
            <div className="p-4">
              <dt className="text-[11px] text-neutral-500">Saldo</dt>
              <dd className={`text-sm font-semibold ${order.balance > 0 ? "text-rose-600" : "text-neutral-900"}`}>{formatUSD(order.balance)}</dd>
            </div>
          </dl>
        </article>
      )}

      <div className="mt-6 space-y-3">
        {nextOrder && (
          <p className="rounded-2xl bg-amber-50 px-4 py-3 text-center text-sm text-amber-800">
            Próximo pedido a SHEIN / Temu: <b>{nextOrder}</b>
            {settings.announcement && <span className="mt-0.5 block text-xs">{settings.announcement}</span>}
          </p>
        )}
        <a
          href={help}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-semibold text-white"
        >
          <MessageCircle className="h-5 w-5" /> ¿Dudas? Escríbenos por WhatsApp
        </a>
        {!order && (
          <p className="text-center text-xs text-neutral-500">
            ¿Aún no tienes pedido?{" "}
            <Link href="/cotizar" className="font-medium text-neutral-900 underline underline-offset-2">
              Cotiza tu encargo
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

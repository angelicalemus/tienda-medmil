import Link from "next/link";
import { Check, MapPin, MessageCircle, PackageSearch, SearchX, Truck } from "lucide-react";
import { FxHero } from "@/components/fx-hero";
import { deliveryMeta, formatDeadline, formatUSD, orderGrandTotal, ORDER_STATUSES, statusMeta, STORE_NAME, whatsappUrl } from "@/lib/config";
import { findOrderByCode, findOrdersByPhone, getSettings } from "@/lib/data";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Rastrea tu pedido" };

type Lookup = { kind: "code"; code: string } | { kind: "phone"; phone: string } | null;

function parseQuery(raw?: string): Lookup {
  const clean = (raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!clean) return null;
  const med = clean.match(/^MED(\d{1,6})$/);
  if (med) return { kind: "code", code: `MED-${med[1].padStart(3, "0")}` };
  if (/^\d+$/.test(clean)) {
    if (clean.length >= 8) return { kind: "phone", phone: clean };
    return { kind: "code", code: `MED-${clean.padStart(3, "0")}` };
  }
  return clean.length === 6 ? { kind: "code", code: clean } : null;
}

export default async function TrackingPage({ searchParams }: { searchParams: Promise<{ q?: string; codigo?: string }> }) {
  const sp = await searchParams;
  const raw = (sp.q ?? sp.codigo ?? "").trim().slice(0, 30);
  const lookup = parseQuery(raw);
  const [settings, orders] = await Promise.all([
    getSettings(),
    !lookup
      ? Promise.resolve([] as Order[])
      : lookup.kind === "code"
        ? findOrderByCode(lookup.code).then((o) => (o ? [o] : [])).catch(() => [])
        : findOrdersByPhone(lookup.phone).catch(() => []),
  ]);
  const deadline = settings.order_deadline && new Date(settings.order_deadline).getTime() > Date.now() ? formatDeadline(settings.order_deadline) : null;
  const ref = lookup?.kind === "code" ? lookup.code : null;
  const help = whatsappUrl(`¡Hola ${STORE_NAME}! Tengo una consulta sobre mi pedido${ref ? ` ${ref}` : ""}.`, settings.whatsapp_number);

  return (
    <div className="mx-auto max-w-lg">
      <FxHero
        className="mb-6"
        eyebrow="Rastrea tu pedido"
        title="¿Dónde está mi pedido?"
        description="Escribe tu código de pedido (ej. MED-001) o el teléfono con el que hiciste tu encargo."
      />

      <form method="get" className="flex gap-2">
        <input
          name="q"
          defaultValue={raw}
          placeholder="MED-001 o 7000 0000"
          maxLength={30}
          autoCapitalize="characters"
          autoComplete="off"
          aria-label="Código de pedido o teléfono"
          className="input h-12 flex-1 text-center font-mono text-lg uppercase tracking-[0.15em] placeholder:tracking-normal"
        />
        <button className="btn-primary h-12 shrink-0">
          <PackageSearch className="h-4 w-4" /> Buscar
        </button>
      </form>

      {raw && orders.length === 0 && (
        <div className="mt-6 rounded-3xl bg-neutral-50 p-6 text-center ring-1 ring-neutral-100">
          <SearchX className="mx-auto h-8 w-8 text-neutral-400" />
          <p className="mt-2 text-sm font-medium">No encontramos pedidos con “{raw}”</p>
          <p className="mt-1 text-xs text-neutral-500">Revisa el código o el teléfono (8 dígitos), o escríbenos.</p>
        </div>
      )}

      {orders.length > 1 && <p className="mt-6 text-sm text-neutral-500">Encontramos {orders.length} pedidos con ese teléfono:</p>}
      <div className="space-y-4">
        {orders.map((o) => (
          <OrderStatusCard key={o.id} order={o} />
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {deadline && (
          <p className="rounded-2xl bg-amber-50 px-4 py-3 text-center text-sm text-amber-800">
            Cierre del próximo pedido SHEIN / Temu: <b>{deadline}</b>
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
        {orders.length === 0 && (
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

function OrderStatusCard({ order }: { order: Order }) {
  const current = ORDER_STATUSES.findIndex((x) => x.value === order.status);
  const pct = Math.round((Math.max(current, 0) / (ORDER_STATUSES.length - 1)) * 100);
  const delivery = deliveryMeta(order.delivery_method);
  const meta = statusMeta(order.status);
  return (
    <article className="mt-6 overflow-hidden rounded-3xl bg-white ring-1 ring-neutral-200">
      <header className="flex items-start justify-between gap-3 border-b border-neutral-100 p-5">
        <div>
          <p className="font-mono text-xs font-semibold tracking-wider text-neutral-500">{order.tracking_code}</p>
          <h2 className="text-lg font-semibold">Hola, {order.customer_name.split(" ")[0]}</h2>
          <p className="text-xs text-neutral-500">
            {order.platform}
            {order.cycle ? ` · ${order.cycle}` : ""}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${meta.className}`}>{meta.label}</span>
      </header>

      <div className="px-5 pt-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-neutral-900">{meta.step}</span>
          <span className="text-neutral-500">{pct}%</span>
        </div>
        <div
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-neutral-100"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progreso del pedido"
        >
          <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-blue-500 transition-all" style={{ width: `${Math.max(pct, 4)}%` }} />
        </div>
      </div>

      <ol className="p-5">
        {ORDER_STATUSES.map((s, i) => {
          const done = i <= current;
          return (
            <li key={s.value} className="relative flex gap-3 pb-4 last:pb-0">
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
                {s.step}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mx-5 mb-5 flex gap-3 rounded-2xl bg-sky-50 p-3 text-sm">
        {delivery?.value === "envio" ? <Truck className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" /> : <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />}
        <span>
          <b className="block font-semibold">{delivery ? delivery.label : "Modalidad de entrega por confirmar"}</b>
          {delivery?.value === "envio" && order.shipping_details?.municipality && (
            <span className="block text-xs text-neutral-600">
              Destino: {order.shipping_details.municipality}
              {order.shipping_details.department ? `, ${order.shipping_details.department}` : ""}
            </span>
          )}
          {order.delivery_note && <span className="block text-xs text-neutral-600">{order.delivery_note}</span>}
        </span>
      </div>

      <dl className="grid grid-cols-3 border-t border-neutral-100 text-center">
        <div className="p-4">
          <dt className="text-[11px] text-neutral-500">Total{order.shipping_fee > 0 ? " + envío" : ""}</dt>
          <dd className="text-sm font-semibold">{formatUSD(orderGrandTotal(order))}</dd>
        </div>
        <div className="border-x border-neutral-100 p-4">
          <dt className="text-[11px] text-neutral-500">Abonado</dt>
          <dd className="text-sm font-semibold text-emerald-600">{formatUSD(order.deposit)}</dd>
        </div>
        <div className="p-4">
          <dt className="text-[11px] text-neutral-500">Saldo pendiente</dt>
          <dd className={`text-sm font-semibold ${order.balance > 0 ? "text-rose-600" : "text-neutral-900"}`}>{formatUSD(order.balance)}</dd>
        </div>
      </dl>
    </article>
  );
}

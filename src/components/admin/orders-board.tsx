"use client";

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Copy, ExternalLink, MapPin, PackageSearch, Pencil, Phone, Plus, ReceiptText, Send, Trash, Truck, X } from "lucide-react";
import { createOrder, deleteOrder, editOrder, setOrderStatus } from "@/app/actions/admin";
import { Badge } from "@caeher/meridian-ui";
import { customerWhatsApp, DELIVERY_OPTIONS, deliveryMeta, EMPTY_SHIPPING, formatUSD, shippingLines, orderGrandTotal, ORDER_STATUSES, PLATFORMS, statusMeta, STORE_NAME } from "@/lib/config";
import { BrandLogo } from "../brand-logo";
import { ShippingFields } from "../shipping-fields";
import type { ActionState, Order, OrderStatus } from "@/lib/types";
import { FormMessage, SubmitButton } from "./submit-button";

export function OrdersBoard({ orders }: { orders: Order[] }) {
  const [status, setStatus] = useState<string>("activos");
  const [cycle, setCycle] = useState<string>("");
  const [query, setQuery] = useState("");
  const [showNew, setShowNew] = useState(false);

  const cycles = useMemo(() => Array.from(new Set(orders.map((o) => o.cycle).filter(Boolean))) as string[], [orders]);

  const filtered = orders.filter(
    (o) =>
      (status === "todos" || (status === "activos" ? o.status !== "entregado" : o.status === status)) &&
      (!cycle || o.cycle === cycle) &&
      (!query || `${o.customer_name} ${o.description} ${o.tracking_code ?? ""} ${o.phone ?? ""}`.toLowerCase().includes(query.toLowerCase())),
  );

  const countBy = (s: string) => orders.filter((o) => o.status === s).length;

  return (
    <div className="space-y-4">
      {showNew ? (
        <NewOrder cycles={cycles} onClose={() => setShowNew(false)} />
      ) : (
        <button onClick={() => setShowNew(true)} className="btn-primary w-full sm:w-auto">
          <Plus className="h-4 w-4" /> Registrar encargo
        </button>
      )}

      <div className="space-y-3">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {[
            { value: "activos", label: `Activos (${orders.length - countBy("entregado")})` },
            ...ORDER_STATUSES.map((s) => ({ value: s.value, label: `${s.label} (${countBy(s.value)})` })),
            { value: "todos", label: `Todos (${orders.length})` },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setStatus(f.value)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                status === f.value ? "bg-neutral-900 text-white" : "bg-white text-neutral-600 ring-1 ring-neutral-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar clienta, código o teléfono…" className="input h-10" />
          <select value={cycle} onChange={(e) => setCycle(e.target.value)} className="input h-10">
            <option value="">Todos los ciclos</option>
            {cycles.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((o) => (
          <OrderCard key={o.id} order={o} cycles={cycles} />
        ))}
      </div>
      {filtered.length === 0 && <p className="py-12 text-center text-sm text-neutral-500">No hay pedidos con estos filtros.</p>}
    </div>
  );
}

function NewOrder({ cycles, onClose }: { cycles: string[]; onClose: () => void }) {
  const [state, action] = useActionState(createOrder, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Nuevo encargo</h2>
        <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-neutral-100" aria-label="Cerrar">
          <X className="h-4 w-4" />
        </button>
      </div>
      <OrderFields cycles={cycles} />
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">Guardar encargo</SubmitButton>
    </form>
  );
}

function OrderFields({ order, cycles }: { order?: Order; cycles: string[] }) {
  const [total, setTotal] = useState(order ? String(order.total) : "");
  const [deposit, setDeposit] = useState(order ? String(order.deposit) : "");
  const [shipping, setShipping] = useState(order?.shipping_fee ? String(order.shipping_fee) : "");
  const [delivery, setDelivery] = useState<string>(order?.delivery_method ?? "");
  const [shipDetails, setShipDetails] = useState(order?.shipping_details ?? EMPTY_SHIPPING);
  const balance = (Number(total) || 0) + (Number(shipping) || 0) - (Number(deposit) || 0);
  const listId = `cycles-${order?.id ?? "new"}`;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1.4fr_1fr] gap-3">
        <input name="customer_name" required defaultValue={order?.customer_name} placeholder="Nombre de la clienta" className="input" />
        <input name="phone" type="tel" inputMode="tel" defaultValue={order?.phone ?? ""} placeholder="Teléfono" aria-label="Teléfono" className="input" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <select name="platform" defaultValue={order?.platform ?? "SHEIN"} className="input">
          {PLATFORMS.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <select name="status" defaultValue={order?.status ?? "pendiente"} className="input">
          {ORDER_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <textarea
        name="description"
        defaultValue={order?.description}
        rows={2}
        placeholder="Descripción o enlace(s) del pedido"
        className="input h-auto py-3"
      />
      <input name="cycle" list={listId} defaultValue={order?.cycle ?? ""} placeholder="Ciclo (ej. Ciclo Diciembre 1)" className="input" />
      <datalist id={listId}>
        {cycles.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <select name="delivery_method" value={delivery} onChange={(e) => setDelivery(e.target.value)} className="input" aria-label="Modalidad de entrega">
        <option value="">Entrega: por definir</option>
        {DELIVERY_OPTIONS.map((d, i) => (
          <option key={d.value} value={d.value}>
            {i + 1}) {d.label}
          </option>
        ))}
      </select>
      {delivery === "envio" && <ShippingFields value={shipDetails} onChange={setShipDetails} required={false} title="Datos de la guía de envío" />}
      <input
        name="delivery_note"
        defaultValue={order?.delivery_note ?? ""}
        maxLength={200}
        placeholder={delivery === "envio" ? "Paquetería o nota interna (opcional)" : "Nota de entrega (opcional)"}
        className="input"
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <MoneyInput name="total" label="Monto pedido" value={total} onChange={setTotal} required />
        <MoneyInput name="shipping_fee" label="Envío extra" value={shipping} onChange={setShipping} />
        <MoneyInput name="deposit" label="Anticipo" value={deposit} onChange={setDeposit} />
        <div>
          <span className="mb-1 block text-xs font-medium text-neutral-500">Saldo</span>
          <div className={`flex h-12 items-center rounded-2xl bg-neutral-50 px-3 text-sm font-semibold ${balance > 0 ? "text-rose-600" : "text-emerald-600"}`}>
            {formatUSD(balance)}
          </div>
        </div>
      </div>
    </div>
  );
}

function MoneyInput({ name, label, value, onChange, required }: { name: string; label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-neutral-500">{label}</span>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-neutral-400">$</span>
        <input
          name={name}
          required={required}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))}
          placeholder="0.00"
          className="input px-3 pl-6"
        />
      </div>
    </label>
  );
}

function isUrl(s: string) {
  return /^https?:\/\/\S+$/i.test(s.trim());
}

function OrderCard({ order: o, cycles }: { order: Order; cycles: string[] }) {
  const [editing, setEditing] = useState(false);
  const [receipt, setReceipt] = useState(false);
  const [pending, start] = useTransition();
  const meta = statusMeta(o.status);
  const [state, action] = useActionState(editOrder.bind(null, o.id) as (s: ActionState, fd: FormData) => Promise<ActionState>, {});

  useEffect(() => {
    if (state.ok) setEditing(false);
  }, [state]);

  if (editing) {
    return (
      <form action={action} className="card space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Editar encargo</h3>
          <button type="button" onClick={() => setEditing(false)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-neutral-100" aria-label="Cancelar">
            <X className="h-4 w-4" />
          </button>
        </div>
        <OrderFields order={o} cycles={cycles} />
        <FormMessage state={state} />
        <SubmitButton className="btn-primary w-full">Guardar cambios</SubmitButton>
      </form>
    );
  }

  return (
    <article className={`card space-y-3 ${pending ? "opacity-60" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{o.customer_name}</h3>
          <p className="text-xs text-neutral-500">
            <Badge variant="solid" className={`mr-1.5 px-1.5 text-[10px] font-bold ${o.platform === "SHEIN" ? "bg-neutral-900 text-white" : "bg-orange-500 text-white"}`}>
              {o.platform}
            </Badge>
            {o.cycle ?? "Sin ciclo"} · {new Date(o.created_at).toLocaleDateString("es-SV", { day: "numeric", month: "short" })}
          </p>
        </div>
        <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${meta.className}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
          {meta.label}
        </span>
      </div>

      {o.description &&
        (isUrl(o.description) ? (
          <a href={o.description} target="_blank" rel="noreferrer" className="flex items-center gap-1 truncate text-sm text-sky-700 underline-offset-2 hover:underline">
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{o.description}</span>
          </a>
        ) : (
          <p className="line-clamp-2 text-sm text-neutral-600">{o.description}</p>
        ))}

      <DeliveryLine order={o} />

      {o.tracking_code && <TrackingCode order={o} />}

      <dl className="grid grid-cols-3 gap-2 rounded-2xl bg-neutral-50 p-3 text-center">
        <div>
          <dt className="text-[11px] text-neutral-500">Total{o.shipping_fee > 0 ? " + envío" : ""}</dt>
          <dd className="text-sm font-semibold">{formatUSD(orderGrandTotal(o))}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-neutral-500">Anticipo</dt>
          <dd className="text-sm font-semibold text-emerald-600">{formatUSD(o.deposit)}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-neutral-500">Saldo</dt>
          <dd className={`text-sm font-semibold ${o.balance > 0 ? "text-rose-600" : "text-neutral-400"}`}>{o.balance > 0 ? formatUSD(o.balance) : "Pagado"}</dd>
        </div>
      </dl>

      <div className="flex items-center gap-2">
        <select
          value={o.status}
          disabled={pending}
          onChange={(e) => start(() => setOrderStatus(o.id, e.target.value as OrderStatus))}
          className="input h-9 flex-1 rounded-full text-xs"
          aria-label="Cambiar estado"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <button onClick={() => setReceipt(true)} className="btn-ghost" aria-label="Ver comprobante">
          <ReceiptText className="h-3.5 w-3.5" /> <span className="max-sm:sr-only">Ver comprobante</span>
        </button>
        <button onClick={() => setEditing(true)} className="btn-ghost" aria-label="Editar">
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          disabled={pending}
          onClick={() => confirm(`¿Eliminar el pedido de ${o.customer_name}?`) && start(() => deleteOrder(o.id))}
          className="btn-ghost text-rose-600 hover:bg-rose-50"
          aria-label="Eliminar"
        >
          <Trash className="h-3.5 w-3.5" />
        </button>
      </div>
      {receipt && <Receipt order={o} onClose={() => setReceipt(false)} />}
    </article>
  );
}

function DeliveryLine({ order: o }: { order: Order }) {
  const d = deliveryMeta(o.delivery_method);
  const Icon = d?.value === "envio" ? Truck : MapPin;
  return (
    <div className="space-y-1 text-xs text-neutral-600">
      <p className="flex items-start gap-1.5">
        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
        <span>
          {d ? d.label : <span className="text-neutral-400">Entrega por definir</span>}
          {o.shipping_fee > 0 && <b className="ml-1 font-semibold text-neutral-800">+{formatUSD(o.shipping_fee)} envío</b>}
          {o.delivery_note && <span className="block text-neutral-500">{o.delivery_note}</span>}
        </span>
      </p>
      {o.delivery_method === "envio" && o.shipping_details && (
        <ul className="ml-5 space-y-0.5 rounded-xl bg-sky-50/70 px-3 py-2 text-[11px] leading-relaxed text-neutral-700">
          {shippingLines(o.shipping_details).map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      )}
      {o.phone && (
        <p className="flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5 shrink-0 text-sky-600" /> {o.phone}
        </p>
      )}
    </div>
  );
}

function receiptText(o: Order) {
  const d = deliveryMeta(o.delivery_method);
  return [
    `*${STORE_NAME} · Comprobante de pedido*`,
    `Código: *${o.tracking_code ?? "—"}*`,
    `Clienta: ${o.customer_name}`,
    `Plataforma: ${o.platform}${o.cycle ? ` · ${o.cycle}` : ""}`,
    `Entrega: ${d ? d.label : "Por definir"}`,
    ...(o.delivery_method === "envio" && o.shipping_details ? ["*Datos para la guía de envío*", ...shippingLines(o.shipping_details)] : []),
    o.delivery_note ? `Nota de entrega: ${o.delivery_note}` : null,
    o.description ? `Detalle: ${o.description}` : null,
    "",
    `Monto del pedido: ${formatUSD(o.total)}`,
    o.shipping_fee > 0 ? `Envío extra: ${formatUSD(o.shipping_fee)}` : null,
    `*Total: ${formatUSD(orderGrandTotal(o))}*`,
    `Abono pagado: ${formatUSD(o.deposit)}`,
    `*Saldo pendiente: ${formatUSD(o.balance)}*`,
    `Estado: ${statusMeta(o.status).step}`,
    o.tracking_code ? `\nRastrea tu pedido: ${window.location.origin}/seguimiento?q=${o.tracking_code}` : null,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

function Receipt({ order: o, onClose }: { order: Order; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const d = deliveryMeta(o.delivery_method);
  const meta = statusMeta(o.status);
  const phone = customerWhatsApp(o.phone);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);
  const copy = async () => {
    await navigator.clipboard.writeText(receiptText(o));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const share = () => window.open(`https://wa.me/${phone ?? ""}?text=${encodeURIComponent(receiptText(o))}`, "_blank");
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/50 p-4 backdrop-blur-[2px]" onClick={onClose} role="dialog" aria-modal="true" aria-label="Comprobante">
      <div className="w-full max-w-sm space-y-3" onClick={(e) => e.stopPropagation()}>
        <div id={`receipt-${o.id}`} className="overflow-hidden rounded-3xl bg-white shadow-2xl">
          <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-100 via-sky-100 to-blue-200 p-4">
            <BrandLogo size={56} className="rounded-2xl ring-1 ring-white/70" />
            <div className="min-w-0">
              <p className="text-base font-semibold">{STORE_NAME}</p>
              <p className="text-xs text-neutral-600">Comprobante de pedido</p>
            </div>
            <span className="ml-auto rounded-xl bg-white px-2.5 py-1.5 text-center">
              <span className="block text-[9px] uppercase tracking-wider text-neutral-500">Código</span>
              <b className="font-mono text-sm tracking-wider">{o.tracking_code ?? "—"}</b>
            </span>
          </div>
          <div className="space-y-3 p-4 text-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-neutral-500">Clienta</p>
                <p className="font-semibold">{o.customer_name}</p>
                <p className="text-xs text-neutral-500">
                  {o.platform}
                  {o.cycle ? ` · ${o.cycle}` : ""} · {new Date(o.created_at).toLocaleDateString("es-SV", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${meta.className}`}>{meta.label}</span>
            </div>
            <div className="rounded-2xl bg-sky-50 p-3">
              <p className="text-xs text-neutral-500">Entrega</p>
              <p className="font-medium">{d ? d.label : "Por definir"}</p>
              {o.delivery_method === "envio" && o.shipping_details && (
                <ul className="mt-1.5 space-y-0.5 border-t border-sky-100 pt-1.5 text-xs text-neutral-700">
                  {shippingLines(o.shipping_details).map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              )}
              {o.delivery_note && <p className="mt-1 text-xs text-neutral-600">{o.delivery_note}</p>}
            </div>
            {o.description && (
              <div>
                <p className="text-xs text-neutral-500">Detalle</p>
                <p className="line-clamp-4 break-words text-neutral-700">{o.description}</p>
              </div>
            )}
            <dl className="space-y-1.5 border-t border-dashed border-neutral-200 pt-3">
              <ReceiptRow label="Monto del pedido" value={formatUSD(o.total)} />
              {o.shipping_fee > 0 && <ReceiptRow label="Envío extra" value={formatUSD(o.shipping_fee)} />}
              <ReceiptRow label="Total" value={formatUSD(orderGrandTotal(o))} strong />
              <ReceiptRow label="Abono pagado" value={formatUSD(o.deposit)} className="text-emerald-600" />
              <div className="flex items-center justify-between rounded-2xl bg-neutral-900 px-3 py-2.5 text-white">
                <dt className="text-sm">Saldo pendiente</dt>
                <dd className="text-lg font-semibold">{formatUSD(o.balance)}</dd>
              </div>
            </dl>
            <p className="text-center text-[11px] leading-relaxed text-neutral-400">
              {DELIVERY_OPTIONS.map((x) => (x.value === "envio" ? "Envíos a todo el país (costo extra)" : `${x.city}: ${x.schedule}`)).join(" · ")}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={copy} className="btn-primary bg-white text-neutral-900">
            <Copy className="h-4 w-4" /> {copied ? "¡Copiado!" : "Copiar texto"}
          </button>
          <button onClick={share} className="btn-primary bg-[#25D366]">
            <Send className="h-4 w-4" /> WhatsApp
          </button>
        </div>
        <button onClick={onClose} className="w-full py-2 text-sm font-medium text-white/80">
          Cerrar
        </button>
      </div>
    </div>
  );
}

function ReceiptRow({ label, value, strong, className = "" }: { label: string; value: string; strong?: boolean; className?: string }) {
  return (
    <div className={`flex justify-between ${strong ? "font-semibold" : "text-neutral-600"} ${className}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function TrackingCode({ order: o }: { order: Order }) {
  const share = () => {
    const link = `${window.location.origin}/seguimiento?q=${o.tracking_code}`;
    const text = [
      `¡Hola ${o.customer_name.split(" ")[0]}! Tu encargo de ${o.platform} en ${STORE_NAME} quedó registrado.`,
      `Código de seguimiento: *${o.tracking_code}*`,
      `Consulta el estado aquí: ${link}`,
    ].join("\n");
    window.open(`https://wa.me/${customerWhatsApp(o.phone) ?? ""}?text=${encodeURIComponent(text)}`, "_blank");
  };
  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl border border-dashed border-neutral-200 px-3 py-2">
      <span className="flex items-center gap-1.5 text-xs text-neutral-500">
        <PackageSearch className="h-3.5 w-3.5" />
        Código <b className="select-all font-mono text-sm tracking-widest text-neutral-900">{o.tracking_code}</b>
      </span>
      <button type="button" onClick={share} className="btn-ghost h-8 border-emerald-200 text-emerald-700 hover:bg-emerald-50">
        <Send className="h-3.5 w-3.5" /> Enviar
      </button>
    </div>
  );
}

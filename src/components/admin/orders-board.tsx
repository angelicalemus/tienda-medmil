"use client";

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ExternalLink, PackageSearch, Pencil, Plus, Send, Trash, X } from "lucide-react";
import { createOrder, deleteOrder, editOrder, setOrderStatus } from "@/app/actions/admin";
import { Badge, StatCard, StatGrid } from "@caeher/meridian-ui";
import { formatUSD, ORDER_STATUSES, PLATFORMS, statusMeta, STORE_NAME } from "@/lib/config";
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
      (!query || `${o.customer_name} ${o.description}`.toLowerCase().includes(query.toLowerCase())),
  );

  const totals = filtered.reduce(
    (acc, o) => ({ total: acc.total + o.total, deposit: acc.deposit + o.deposit, balance: acc.balance + o.balance }),
    { total: 0, deposit: 0, balance: 0 },
  );

  const countBy = (s: string) => orders.filter((o) => o.status === s).length;

  return (
    <div className="space-y-4">
      <StatGrid className="grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-3">
        <StatCard className="rounded-2xl p-3 sm:p-4" label="Total a cobrar" value={<span className="text-base sm:text-2xl">{formatUSD(totals.total)}</span>} sub={`${filtered.length} pedidos`} />
        <StatCard className="rounded-2xl p-3 sm:p-4" label="Anticipos" value={<span className="text-base text-emerald-600 sm:text-2xl">{formatUSD(totals.deposit)}</span>} />
        <StatCard className="rounded-2xl p-3 sm:p-4" label="Saldo pendiente" value={<span className="text-base text-rose-600 sm:text-2xl">{formatUSD(totals.balance)}</span>} />
      </StatGrid>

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
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar clienta…" className="input h-10" />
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
  const balance = (Number(total) || 0) - (Number(deposit) || 0);
  const listId = `cycles-${order?.id ?? "new"}`;
  return (
    <div className="space-y-3">
      <input name="customer_name" required defaultValue={order?.customer_name} placeholder="Nombre de la clienta" className="input" />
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
      <div className="grid grid-cols-3 gap-2">
        <MoneyInput name="total" label="Total" value={total} onChange={setTotal} required />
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

      {o.tracking_code && <TrackingCode order={o} />}

      <dl className="grid grid-cols-3 gap-2 rounded-2xl bg-neutral-50 p-3 text-center">
        <div>
          <dt className="text-[11px] text-neutral-500">Total</dt>
          <dd className="text-sm font-semibold">{formatUSD(o.total)}</dd>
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
    </article>
  );
}

function TrackingCode({ order: o }: { order: Order }) {
  const share = () => {
    const link = `${window.location.origin}/seguimiento?codigo=${o.tracking_code}`;
    const text = [
      `¡Hola ${o.customer_name.split(" ")[0]}! Tu encargo de ${o.platform} en ${STORE_NAME} quedó registrado.`,
      `Código de seguimiento: *${o.tracking_code}*`,
      `Consulta el estado aquí: ${link}`,
    ].join("\n");
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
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

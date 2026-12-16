"use client";

import { useMemo, useState } from "react";
import { Link as LinkIcon, MessageCircle, Minus, Plus } from "lucide-react";
import { BorderBeam, NoiseOverlay } from "@caeher/meridian-ui";
import { formatUSD, PLATFORMS, STORE_NAME, whatsappUrl } from "@/lib/config";
import { calcQuote } from "@/lib/quote";
import type { QuoteRate } from "@/lib/types";

export function QuoteForm({ rates }: { rates: QuoteRate[] }) {
  const [platform, setPlatform] = useState<string>(PLATFORMS[0]);
  const [link, setLink] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState(1);
  const [rateId, setRateId] = useState(rates[0]?.id ?? "");
  const [details, setDetails] = useState("");

  const rate = rates.find((r) => r.id === rateId);
  const priceNum = Number(price.replace(",", "."));
  const q = useMemo(() => calcQuote(priceNum, qty, rate), [priceNum, qty, rate]);
  const valid = priceNum > 0 && !!rate;

  const send = () => {
    const msg = [
      `¡Hola ${STORE_NAME}! Quiero cotizar este encargo:`,
      "",
      `Plataforma: ${platform}`,
      `Enlace: ${link.trim() || "(sin enlace)"}`,
      `Tipo de artículo: ${rate?.label}`,
      `Cantidad: ${q.qty}`,
      details.trim() ? `Talla / color / notas: ${details.trim()}` : null,
      `Precio en la app: ${formatUSD(priceNum)} c/u`,
      "",
      `*Precio final cotizado: ${formatUSD(q.total)}*`,
    ]
      .filter((l) => l !== null)
      .join("\n");
    window.open(whatsappUrl(msg), "_blank");
  };

  if (rates.length === 0) {
    return <p className="rounded-2xl bg-neutral-50 p-6 text-center text-sm text-neutral-500">El cotizador no está disponible por el momento.</p>;
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2 rounded-full bg-neutral-100 p-1">
        {PLATFORMS.map((p) => (
          <button
            key={p}
            onClick={() => setPlatform(p)}
            className={`rounded-full py-2.5 text-sm font-semibold transition ${platform === p ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500"}`}
          >
            {p}
          </button>
        ))}
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-neutral-700">Enlace del producto</span>
        <div className="relative">
          <LinkIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="url"
            inputMode="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder={platform === "SHEIN" ? "https://www.shein.com/…" : "https://www.temu.com/…"}
            className="input pl-10"
          />
        </div>
      </label>

      <div className="grid grid-cols-[1fr_auto] gap-3">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-neutral-700">Precio en la app (USD)</span>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-neutral-400">$</span>
            <input
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/[^0-9.,]/g, ""))}
              placeholder="0.00"
              className="input pl-8"
            />
          </div>
        </label>
        <div>
          <span className="mb-1.5 block text-sm font-medium text-neutral-700">Cantidad</span>
          <div className="flex h-12 items-center rounded-2xl border border-neutral-200">
            <button onClick={() => setQty((v) => Math.max(1, v - 1))} className="grid h-full w-10 place-items-center" aria-label="Menos">
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-6 text-center text-sm font-semibold">{qty}</span>
            <button onClick={() => setQty((v) => Math.min(50, v + 1))} className="grid h-full w-10 place-items-center" aria-label="Más">
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-neutral-700">Tipo de artículo</span>
        <div className="grid grid-cols-2 gap-2">
          {rates.map((r) => (
            <button
              key={r.id}
              onClick={() => setRateId(r.id)}
              className={`rounded-2xl border px-3 py-3 text-left text-sm font-medium transition ${
                rateId === r.id ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-200 text-neutral-700 hover:border-neutral-400"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-neutral-700">
          Talla, color o notas <span className="font-normal text-neutral-400">(opcional)</span>
        </span>
        <input value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Ej. Talla M, color negro" className="input" />
      </label>

      <div className="fx-surface overflow-hidden rounded-3xl bg-gradient-to-br from-rose-50 via-white to-amber-50 p-5 ring-1 ring-neutral-100">
        <NoiseOverlay layer="under" opacity={0.14} />
        {valid && <BorderBeam size={120} duration={7} colorFrom="#fb7185" colorTo="#fdba74" />}
        <div className="space-y-1.5 text-sm text-neutral-600">
          <Row label={`Precio del producto${q.qty > 1 ? ` (×${q.qty})` : ""}`} value={formatUSD(q.subtotal)} />
          <Row label="Servicio y envío" value={formatUSD(q.commission + q.fee)} />
        </div>
        <div className="mt-3 flex items-end justify-between border-t border-neutral-200/70 pt-3">
          <span className="text-sm font-medium">Precio final</span>
          <span className="text-3xl font-semibold tracking-tight">{formatUSD(valid ? q.total : 0)}</span>
        </div>
        <p className="mt-2 text-xs text-neutral-500">Precio puesto en El Salvador. Sujeto a confirmación de disponibilidad.</p>
      </div>

      <button
        onClick={send}
        disabled={!valid}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-40"
      >
        <MessageCircle className="h-5 w-5" />
        Enviar cotización por WhatsApp
      </button>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span className="font-medium text-neutral-800">{value}</span>
    </div>
  );
}

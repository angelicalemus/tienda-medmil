"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { Plus, Trash } from "lucide-react";
import { saveRates } from "@/app/actions/admin";
import { formatUSD } from "@/lib/config";
import { calcQuote } from "@/lib/quote";
import type { QuoteRate } from "@/lib/types";
import { FormMessage, SubmitButton } from "./submit-button";

type Row = { id: string; label: string; commission_percent: string; fixed_fee: string };

export function RatesForm({ rates }: { rates: QuoteRate[] }) {
  const [state, action] = useFormState(saveRates, {});
  const [rows, setRows] = useState<Row[]>(
    rates.map((r) => ({ id: r.id, label: r.label, commission_percent: String(r.commission_percent), fixed_fee: String(r.fixed_fee) })),
  );
  const [example, setExample] = useState("20");

  const update = (id: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const payload = JSON.stringify(
    rows.map((r) => ({ id: r.id, label: r.label, commission_percent: Number(r.commission_percent), fixed_fee: Number(r.fixed_fee) })),
  );

  return (
    <form action={action} className="mx-auto max-w-2xl space-y-4">
      <div className="card space-y-1">
        <h2 className="font-semibold">Fórmula del cotizador</h2>
        <p className="text-sm text-neutral-600">
          Precio final = <b>precio en la app</b> + <b>comisión %</b> del precio + <b>tarifa fija</b> por artículo (según el tipo).
        </p>
      </div>

      <input type="hidden" name="rates" value={payload} />

      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Tipos de artículo</h2>
          <label className="flex items-center gap-2 text-xs text-neutral-500">
            Ejemplo con $
            <input value={example} onChange={(e) => setExample(e.target.value.replace(/[^0-9.]/g, ""))} inputMode="decimal" className="input h-8 w-16 rounded-full px-2 text-center text-xs" />
          </label>
        </div>
        {rows.map((r) => {
          const preview = calcQuote(Number(example), 1, {
            id: r.id,
            label: r.label,
            commission_percent: Number(r.commission_percent) || 0,
            fixed_fee: Number(r.fixed_fee) || 0,
            sort_order: 0,
          });
          return (
            <div key={r.id} className="space-y-2 rounded-2xl bg-neutral-50 p-3">
              <div className="flex gap-2">
                <input value={r.label} onChange={(e) => update(r.id, { label: e.target.value })} placeholder="Ej. Ropa ligera" className="input h-10 flex-1" />
                <button
                  type="button"
                  onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-rose-600 hover:bg-rose-50"
                  aria-label="Eliminar tipo"
                >
                  <Trash className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                <label>
                  <span className="mb-1 block text-[11px] font-medium text-neutral-500">Comisión %</span>
                  <input value={r.commission_percent} onChange={(e) => update(r.id, { commission_percent: e.target.value.replace(/[^0-9.]/g, "") })} inputMode="decimal" className="input h-10" />
                </label>
                <label>
                  <span className="mb-1 block text-[11px] font-medium text-neutral-500">Tarifa fija $</span>
                  <input value={r.fixed_fee} onChange={(e) => update(r.id, { fixed_fee: e.target.value.replace(/[^0-9.]/g, "") })} inputMode="decimal" className="input h-10" />
                </label>
                <div className="pb-2 text-right text-xs text-neutral-500">
                  {formatUSD(Number(example) || 0)} →<br />
                  <b className="text-sm text-neutral-900">{formatUSD(preview.total)}</b>
                </div>
              </div>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() => setRows((rs) => [...rs, { id: `new-${Date.now()}`, label: "", commission_percent: "30", fixed_fee: "0" }])}
          className="btn-ghost w-full"
        >
          <Plus className="h-3.5 w-3.5" /> Agregar tipo de artículo
        </button>
      </div>

      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">Guardar tarifas</SubmitButton>
    </form>
  );
}

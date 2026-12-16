"use client";

import { MapPin, Truck } from "lucide-react";
import { DELIVERY_OPTIONS } from "@/lib/config";
import type { DeliveryMethod } from "@/lib/types";

export function DeliveryPicker({ value, onChange }: { value: DeliveryMethod | null; onChange: (v: DeliveryMethod) => void }) {
  return (
    <div role="radiogroup" aria-label="Método de entrega" className="space-y-2">
      {DELIVERY_OPTIONS.map((d, i) => {
        const active = value === d.value;
        const Icon = d.value === "envio" ? Truck : MapPin;
        return (
          <button
            key={d.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(d.value)}
            className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
              active ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-200 hover:border-neutral-400"
            }`}
          >
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${active ? "bg-white/15" : "bg-sky-50 text-sky-600"}`}>
              <Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <b className="block text-sm font-semibold">
                {i + 1}) {d.value === "envio" ? "Envío a cualquier parte del país" : `${d.city} - ${d.place}`}
              </b>
              <span className={`text-xs ${active ? "text-white/70" : "text-neutral-500"}`}>
                {d.value === "envio" ? "Costo extra según ubicación/paquetería" : d.schedule}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

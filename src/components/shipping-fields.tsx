"use client";

import { Truck } from "lucide-react";
import { DEPARTMENTS } from "@/lib/config";
import type { ShippingDetails } from "@/lib/types";

export function ShippingFields({
  value,
  onChange,
  required = true,
  title = "Datos para tu guía de envío",
}: {
  value: ShippingDetails;
  onChange: (v: ShippingDetails) => void;
  required?: boolean;
  title?: string;
}) {
  const set = (k: keyof ShippingDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    onChange({ ...value, [k]: e.target.value });
  return (
    <fieldset className="space-y-3 rounded-2xl bg-gradient-to-br from-emerald-50 to-sky-50 p-4 ring-1 ring-sky-100">
      <legend className="sr-only">{title}</legend>
      <p className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
        <Truck className="h-4 w-4 text-sky-600" /> {title}
      </p>
      <Field label="Nombre completo del destinatario">
        <input name="ship_recipient" required={required} value={value.recipient} onChange={set("recipient")} autoComplete="name" placeholder="Ej. María Fernanda López" className="input bg-white" />
      </Field>
      <Field label="Teléfono de contacto">
        <input name="ship_phone" required={required} type="tel" inputMode="tel" autoComplete="tel" value={value.phone} onChange={set("phone")} placeholder="Ej. 7000-0000" className="input bg-white" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Departamento">
          <select name="ship_department" required={required} value={value.department} onChange={set("department")} className="input bg-white">
            <option value="">Elegir…</option>
            {DEPARTMENTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </Field>
        <Field label="Municipio / Ciudad">
          <input name="ship_municipality" required={required} value={value.municipality} onChange={set("municipality")} placeholder="Ej. Usulután" className="input bg-white" />
        </Field>
      </div>
      <Field label="Dirección exacta y puntos de referencia">
        <textarea
          name="ship_address"
          required={required}
          rows={2}
          value={value.address}
          onChange={set("address")}
          placeholder="Colonia, calle, # de casa y una referencia (ej. frente a la iglesia)"
          className="input min-h-[4.5rem] resize-none bg-white py-3"
        />
      </Field>
      <Field label="Indicaciones adicionales" optional>
        <input name="ship_notes" value={value.notes} onChange={set("notes")} placeholder="Ej. Llamar antes de llegar" className="input bg-white" />
      </Field>
      <p className="text-xs text-neutral-500">El costo extra del envío se coordina por WhatsApp según tu ubicación y la paquetería.</p>
    </fieldset>
  );
}

function Field({ label, optional, children }: { label: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-neutral-700">
        {label} {optional && <span className="font-normal text-neutral-400">(opcional)</span>}
      </span>
      {children}
    </label>
  );
}

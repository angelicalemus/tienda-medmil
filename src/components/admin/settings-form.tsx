"use client";

import { useActionState } from "react";
import { CalendarClock, Megaphone, MessageCircle } from "lucide-react";
import { saveSettings } from "@/app/actions/admin";
import { deadlineToInput } from "@/lib/config";
import type { StoreSettings } from "@/lib/types";
import { FormMessage, SubmitButton } from "./submit-button";

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const [state, action] = useActionState(saveSettings, {});
  return (
    <form action={action} className="card space-y-4 self-start">
      <div>
        <h2 className="font-semibold">Ajustes de la tienda</h2>
        <p className="text-sm text-neutral-500">Se muestran en la tienda, el cotizador y el seguimiento.</p>
      </div>
      <label className="block">
        <span className="mb-1 flex items-center gap-1.5 text-sm font-medium text-neutral-700">
          <MessageCircle className="h-4 w-4 text-emerald-600" /> WhatsApp de la tienda
        </span>
        <input
          name="whatsapp_number"
          required
          inputMode="tel"
          defaultValue={settings.whatsapp_number}
          placeholder="50372266902"
          className="input"
        />
        <span className="mt-1 block text-xs text-neutral-500">Con código de país, sin espacios ni “+”. Aquí llegan pedidos y cotizaciones.</span>
      </label>
      <label className="block">
        <span className="mb-1 flex items-center gap-1.5 text-sm font-medium text-neutral-700">
          <CalendarClock className="h-4 w-4 text-amber-600" /> Cierre del próximo pedido SHEIN / Temu
        </span>
        <input name="order_deadline" type="datetime-local" defaultValue={deadlineToInput(settings.order_deadline)} className="input" />
        <span className="mt-1 block text-xs text-neutral-500">Hora de El Salvador. Activa el banner con cuenta regresiva; déjala vacía para ocultarlo.</span>
      </label>
      <label className="block">
        <span className="mb-1 flex items-center gap-1.5 text-sm font-medium text-neutral-700">
          <Megaphone className="h-4 w-4 text-rose-500" /> Anuncio
        </span>
        <input
          name="announcement"
          maxLength={160}
          defaultValue={settings.announcement ?? ""}
          placeholder="Ej. Aparta tu encargo con el 50 % de anticipo"
          className="input"
        />
      </label>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">Guardar ajustes</SubmitButton>
    </form>
  );
}

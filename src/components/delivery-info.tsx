import { MapPin, Truck } from "lucide-react";
import { DELIVERY_OPTIONS } from "@/lib/config";

export function DeliverySection() {
  return (
    <section id="entregas" className="mt-12 scroll-mt-16">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-600">Entregas y envíos</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight">¿Dónde recibes tu pedido?</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {DELIVERY_OPTIONS.map((d) => {
          const ship = d.value === "envio";
          const Icon = ship ? Truck : MapPin;
          return (
            <li
              key={d.value}
              className={`flex gap-3 rounded-3xl p-4 ring-1 ${
                ship ? "bg-gradient-to-br from-emerald-50 to-sky-50 ring-sky-100" : "bg-white ring-neutral-200"
              }`}
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-blue-500 text-white shadow-sm">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <b className="block text-sm font-semibold">{d.city}</b>
                <span className="block text-sm text-neutral-700">{d.place}</span>
                <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${ship ? "bg-white text-sky-700" : "bg-emerald-50 text-emerald-700"}`}>
                  {ship ? "Costo extra a coordinar" : d.schedule}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-neutral-500">
        El costo del envío nacional se coordina por WhatsApp según tu ubicación y la paquetería.
      </p>
    </section>
  );
}

export function DeliveryList({ dark }: { dark?: boolean }) {
  return (
    <ul className="space-y-2 text-sm">
      {DELIVERY_OPTIONS.map((d) => {
        const Icon = d.value === "envio" ? Truck : MapPin;
        return (
          <li key={d.value} className="flex gap-2">
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-emerald-300" : "text-sky-600"}`} />
            <span>
              <b className="font-semibold">{d.value === "envio" ? "Envíos a cualquier parte del país" : `${d.city}: ${d.place}`}</b>
              <span className={dark ? "text-white/60" : "text-neutral-500"}>
                {" "}
                — {d.value === "envio" ? "Disponibles por un costo extra (a coordinar según ubicación/paquetería)" : d.schedule}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

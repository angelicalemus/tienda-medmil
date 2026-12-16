import type { DeliveryMethod, Order, OrderStatus, ShippingDetails } from "./types";

export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "Medmil Store";
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "50372266902").replace(/\D/g, "");

export const CATEGORIES = ["Ropa", "Accesorios", "Hogar", "Belleza", "Tecnología"] as const;
export const PLATFORMS = ["SHEIN", "Temu"] as const;

export const ORDER_STATUSES: { value: OrderStatus; label: string; step: string; className: string; dot: string }[] = [
  { value: "pendiente", label: "Cotizado", step: "Cotizado", className: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  { value: "pedido", label: "Confirmado", step: "Confirmado / Anticipo recibido", className: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
  { value: "en_camino", label: "En camino", step: "Pedido en camino", className: "bg-violet-50 text-violet-700 ring-violet-200", dot: "bg-violet-500" },
  { value: "listo", label: "Listo para entrega", step: "Listo para entrega", className: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  { value: "entregado", label: "Entregado", step: "Entregado", className: "bg-neutral-100 text-neutral-600 ring-neutral-200", dot: "bg-neutral-400" },
];

export function statusMeta(status: string) {
  return ORDER_STATUSES.find((s) => s.value === status) ?? ORDER_STATUSES[0];
}

export function whatsappUrl(text: string, number: string = WHATSAPP_NUMBER) {
  return `https://wa.me/${number.replace(/\D/g, "") || WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export const DELIVERY_OPTIONS: { value: DeliveryMethod; label: string; city: string; place: string; schedule: string }[] = [
  {
    value: "metapan",
    label: "Metapán - Parque Central (Sábados de 8:00 a.m. a 10:30 a.m.)",
    city: "Metapán",
    place: "Parque Central",
    schedule: "Sábados de 8:00 a.m. a 10:30 a.m.",
  },
  {
    value: "santa_ana",
    label: "Santa Ana - Parque Central (Lunes a viernes de 9:00 a.m. a 3:00 p.m.)",
    city: "Santa Ana",
    place: "Parque Central",
    schedule: "Lunes a viernes de 9:00 a.m. a 3:00 p.m.",
  },
  {
    value: "envio",
    label: "Envío a cualquier parte del país (costo extra)",
    city: "Envíos a todo el país",
    place: "Cualquier parte de El Salvador",
    schedule: "Disponible por un costo extra",
  },
];

export const DEPARTMENTS = [
  "Ahuachapán",
  "Cabañas",
  "Chalatenango",
  "Cuscatlán",
  "La Libertad",
  "La Paz",
  "La Unión",
  "Morazán",
  "San Miguel",
  "San Salvador",
  "San Vicente",
  "Santa Ana",
  "Sonsonate",
  "Usulután",
] as const;

export const EMPTY_SHIPPING: ShippingDetails = { recipient: "", phone: "", department: "", municipality: "", address: "", notes: "" };

export function shippingComplete(d: ShippingDetails) {
  return (
    d.recipient.trim().length > 2 &&
    d.phone.replace(/\D/g, "").length >= 8 &&
    !!d.department &&
    d.municipality.trim().length > 1 &&
    d.address.trim().length > 4
  );
}

export function trimShipping(d: ShippingDetails): ShippingDetails {
  return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.trim().replace(/\s+/g, " ")])) as ShippingDetails;
}

export function shippingLines(d: ShippingDetails | null) {
  if (!d) return [];
  return [
    d.recipient && `Destinatario: ${d.recipient}`,
    d.phone && `Teléfono: ${d.phone}`,
    d.department && `Departamento: ${d.department}`,
    d.municipality && `Municipio / Ciudad: ${d.municipality}`,
    d.address && `Dirección: ${d.address}`,
    d.notes && `Indicaciones: ${d.notes}`,
  ].filter(Boolean) as string[];
}

export function deliveryMeta(value: string | null | undefined) {
  return DELIVERY_OPTIONS.find((d) => d.value === value) ?? null;
}

export const orderGrandTotal = (o: Pick<Order, "total" | "shipping_fee">) => Math.round((o.total + o.shipping_fee) * 100) / 100;

const TZ = "America/El_Salvador";
const SV_OFFSET = "-06:00";

export function formatDeadline(iso: string | null, withTime = true) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const text = d.toLocaleString("es-SV", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function deadlineToInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - 6 * 3600_000).toISOString().slice(0, 16);
}

export function inputToDeadline(local: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const d = new Date(`${local}:00${SV_OFFSET}`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function customerWhatsApp(phone: string | null) {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (!digits) return null;
  return digits.length === 8 ? `503${digits}` : digits;
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export function formatUSD(n: number) {
  return usd.format(Number.isFinite(n) ? n : 0);
}

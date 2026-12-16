import type { OrderStatus } from "./types";

export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "Medmil Store";
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "50372266902").replace(/\D/g, "");

export const CATEGORIES = ["Ropa", "Accesorios", "Hogar", "Belleza", "Tecnología"] as const;
export const PLATFORMS = ["SHEIN", "Temu"] as const;

export const ORDER_STATUSES: { value: OrderStatus; label: string; className: string; dot: string }[] = [
  { value: "pendiente", label: "Cotizado", className: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  { value: "pedido", label: "Pedido realizado", className: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
  { value: "en_camino", label: "En tránsito", className: "bg-violet-50 text-violet-700 ring-violet-200", dot: "bg-violet-500" },
  { value: "listo", label: "Listo para entrega", className: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  { value: "entregado", label: "Entregado", className: "bg-neutral-100 text-neutral-600 ring-neutral-200", dot: "bg-neutral-400" },
];

export function statusMeta(status: string) {
  return ORDER_STATUSES.find((s) => s.value === status) ?? ORDER_STATUSES[0];
}

export function whatsappUrl(text: string, number: string = WHATSAPP_NUMBER) {
  return `https://wa.me/${number.replace(/\D/g, "") || WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function formatOrderDate(date: string | null) {
  if (!date) return null;
  const d = new Date(`${date}T12:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const text = d.toLocaleDateString("es-SV", { weekday: "long", day: "numeric", month: "long" });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export function formatUSD(n: number) {
  return usd.format(Number.isFinite(n) ? n : 0);
}

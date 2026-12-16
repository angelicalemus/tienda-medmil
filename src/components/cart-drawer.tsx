"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { Button, confetti } from "@caeher/meridian-ui";
import { deliveryMeta, EMPTY_SHIPPING, formatUSD, shippingComplete, shippingLines, STORE_NAME, trimShipping } from "@/lib/config";
import type { DeliveryMethod, ShippingDetails } from "@/lib/types";
import { ShippingFields } from "./shipping-fields";
import { DeliveryPicker } from "./delivery-picker";
import { useCart } from "./cart-context";
import { ProductImage } from "./product-image";
import { useWhatsApp } from "./store-context";

export function FloatingCartButton() {
  const { count, total, setOpen } = useCart();
  const pathname = usePathname();
  if (count === 0 || pathname !== "/") return null;
  return (
    <button
      onClick={() => setOpen(true)}
      className="fx-noise fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md items-center justify-between overflow-hidden rounded-full bg-neutral-900 py-3 pl-5 pr-3 text-white shadow-2xl shadow-black/25 transition active:scale-[0.98] md:bottom-6"
    >
      <span className="relative z-[2] flex items-center gap-2 text-sm font-medium">
        <ShoppingBag className="h-5 w-5" />
        {count} {count === 1 ? "artículo" : "artículos"}
      </span>
      <span className="relative z-[2] rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-neutral-900">Ver carrito · {formatUSD(total)}</span>
    </button>
  );
}

export function CartDrawer() {
  const { items, total, open, setOpen, setQty, remove, clear } = useCart();
  const waUrl = useWhatsApp();
  const [step, setStep] = useState<"cart" | "checkout">("cart");
  const [name, setName] = useState("");
  const [delivery, setDelivery] = useState<DeliveryMethod | null>(null);
  const [shipping, setShipping] = useState<ShippingDetails>(EMPTY_SHIPPING);
  const [deliveryError, setDeliveryError] = useState(false);
  const ship = delivery === "envio";

  useEffect(() => {
    if (!open) setStep("cart");
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  if (!open) return null;

  const sendOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!delivery) {
      setDeliveryError(true);
      return;
    }
    if (ship && !shippingComplete(shipping)) return;
    const lines = items.map((i, idx) => `${idx + 1}. ${i.name}\n   Talla: ${i.size} · Cant: ${i.qty} · ${formatUSD(i.price * i.qty)}`);
    const msg = [
      `¡Hola ${STORE_NAME}! Quiero hacer este pedido de entrega inmediata:`,
      "",
      ...lines,
      "",
      ship ? `*Total productos: ${formatUSD(total)}* (+ envío a coordinar)` : `*Total a pagar: ${formatUSD(total)}*`,
      "",
      `Nombre: ${name.trim()}`,
      `Entrega: ${deliveryMeta(delivery)?.label}`,
      ...(ship ? ["", "*Datos para la guía de envío*", ...shippingLines(trimShipping(shipping))] : []),
    ]
      .filter((l) => l !== null)
      .join("\n");
    window.open(waUrl(msg), "_blank");
    void confetti({ colors: ["#6ee7b7", "#7dd3fc", "#93c5fd", "#25D366"] });
    clear();
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <div className="absolute inset-x-0 bottom-0 flex max-h-[90dvh] flex-col rounded-t-3xl bg-white shadow-2xl md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[420px] md:rounded-none md:rounded-l-3xl">
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-neutral-200 md:hidden" />
        <div className="flex items-center justify-between px-5 py-3">
          <h2 className="text-lg font-semibold">{step === "cart" ? "Tu carrito" : "Datos de entrega"}</h2>
          <button onClick={() => setOpen(false)} aria-label="Cerrar" className="grid h-9 w-9 place-items-center rounded-full hover:bg-neutral-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 pb-12 pt-6 text-center text-sm text-neutral-500">
            <ShoppingBag className="h-10 w-10 text-neutral-300" />
            Tu carrito está vacío.
          </div>
        ) : step === "cart" ? (
          <>
            <ul className="flex-1 divide-y divide-neutral-100 overflow-y-auto px-5">
              {items.map((i) => (
                <li key={i.id} className="flex gap-3 py-3">
                  <ProductImage src={i.image_url} alt={i.name} className="h-20 w-16 shrink-0 rounded-xl" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-sm font-medium">{i.name}</p>
                      <button onClick={() => remove(i.id)} aria-label="Quitar" className="text-neutral-400 hover:text-neutral-700">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-neutral-500">Talla: {i.size}</p>
                    <div className="mt-auto flex items-center justify-between pt-1">
                      <div className="flex items-center rounded-full border border-neutral-200">
                        <button onClick={() => setQty(i.id, i.qty - 1)} className="grid h-8 w-8 place-items-center" aria-label="Menos">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-medium">{i.qty}</span>
                        <button
                          onClick={() => setQty(i.id, i.qty + 1)}
                          disabled={i.stock > 0 && i.qty >= i.stock}
                          className="grid h-8 w-8 place-items-center disabled:opacity-30"
                          aria-label="Más"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold">{formatUSD(i.price * i.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-neutral-100 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-neutral-500">Total</span>
                <span className="text-xl font-semibold">{formatUSD(total)}</span>
              </div>
              <Button onClick={() => setStep("checkout")} size="lg" className="fx-noise h-12 w-full overflow-hidden rounded-full text-sm font-semibold">
                <span className="relative z-[2]">Hacer pedido</span>
              </Button>
            </div>
          </>
        ) : (
          <form onSubmit={sendOrder} className="flex flex-1 flex-col overflow-y-auto px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <div className="space-y-4">
              <Field label="Tu nombre">
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. María López" className="input" autoComplete="name" />
              </Field>
              <div>
                <span className="mb-1.5 block text-sm font-medium text-neutral-700">Punto de entrega o envío</span>
                <DeliveryPicker
                  value={delivery}
                  onChange={(v) => {
                    setDelivery(v);
                    setDeliveryError(false);
                    if (v === "envio" && !shipping.recipient) setShipping((s) => ({ ...s, recipient: name }));
                  }}
                />
                {deliveryError && <p className="mt-1.5 text-xs font-medium text-rose-600">Elige dónde quieres recibir tu pedido.</p>}
              </div>
              {ship && <ShippingFields value={shipping} onChange={setShipping} />}
              <div className="rounded-2xl bg-neutral-50 p-4 text-sm">
                <p className="mb-2 font-medium">Resumen</p>
                <ul className="space-y-1 text-neutral-600">
                  {items.map((i) => (
                    <li key={i.id} className="flex justify-between gap-3">
                      <span className="truncate">
                        {i.qty}× {i.name} ({i.size})
                      </span>
                      <span>{formatUSD(i.price * i.qty)}</span>
                    </li>
                  ))}
                </ul>
                {ship && (
                  <div className="mt-1 flex justify-between text-neutral-600">
                    <span>Envío nacional</span>
                    <span>A coordinar</span>
                  </div>
                )}
                <div className="mt-3 flex justify-between border-t border-neutral-200 pt-3 font-semibold">
                  <span>Total</span>
                  <span>{formatUSD(total)}</span>
                </div>
              </div>
            </div>
            <div className="mt-6 flex gap-2">
              <button type="button" onClick={() => setStep("cart")} className="h-12 rounded-full border border-neutral-200 px-5 text-sm font-medium">
                Volver
              </button>
              <button type="submit" className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-semibold text-white transition active:scale-[0.98]">
                <MessageCircle className="h-5 w-5" />
                Enviar por WhatsApp
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-neutral-700">{label}</span>
      {children}
    </label>
  );
}

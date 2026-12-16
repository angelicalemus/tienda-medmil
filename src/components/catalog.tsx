"use client";

import { useMemo, useState } from "react";
import { Check, MessageCircle, Plus, Search, ShoppingBag, X } from "lucide-react";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@caeher/meridian-ui";
import { CATEGORIES, formatUSD, STORE_NAME } from "@/lib/config";
import type { Product } from "@/lib/types";
import { useCart } from "./cart-context";
import { ProductImage } from "./product-image";
import { useWhatsApp } from "./store-context";

const CATEGORY_STYLES: Record<string, string> = {
  Ropa: "bg-rose-50 text-rose-700",
  Accesorios: "bg-amber-50 text-amber-700",
  Hogar: "bg-sky-50 text-sky-700",
  Belleza: "bg-fuchsia-50 text-fuchsia-700",
  Tecnología: "bg-violet-50 text-violet-700",
};

export function Catalog({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("Todas");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = products.find((p) => p.id === selectedId) ?? null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => category === "Todas" || p.category === category)
      .filter((p) => !q || `${p.name} ${p.size} ${p.category} ${p.description ?? ""}`.toLowerCase().includes(q))
      .sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)));
  }, [products, query, category]);

  return (
    <div>
      <div className="sticky top-14 z-20 -mx-4 space-y-3 bg-white/90 px-4 pb-3 pt-1 backdrop-blur-md">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar blusas, bolsos, maquillaje…"
            className="h-11 w-full rounded-full border border-neutral-200 bg-neutral-50 pl-10 pr-10 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Limpiar búsqueda" className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {["Todas", ...CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                category === c ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center text-sm text-neutral-500">No encontramos productos con esos filtros.</div>
      ) : (
        <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} onOpen={() => setSelectedId(p.id)} />
          ))}
        </div>
      )}
      <QuickView product={selected} onClose={() => setSelectedId(null)} />
    </div>
  );
}

function isSoldOut(p: Product) {
  return p.is_sold_out || p.stock <= 0;
}

function Availability({ product: p, className = "" }: { product: Product; className?: string }) {
  if (isSoldOut(p)) return <span className={`rounded-full bg-neutral-900/85 px-2.5 py-1 text-[11px] font-semibold text-white ${className}`}>Agotado</span>;
  if (p.stock <= 2)
    return <span className={`rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-semibold text-amber-950 ${className}`}>¡Últimas {p.stock}!</span>;
  return <span className={`rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-white ${className}`}>Disponible</span>;
}

function useAddState(p: Product) {
  const { add, items } = useCart();
  const inCart = items.find((i) => i.id === p.id)?.qty ?? 0;
  const maxed = p.stock > 0 && inCart >= p.stock;
  return { add: () => add(p), inCart, maxed };
}

function ProductCard({ product: p, onOpen }: { product: Product; onOpen: () => void }) {
  const { add, inCart, maxed } = useAddState(p);
  const soldOut = isSoldOut(p);

  return (
    <article className="group">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-neutral-100 ring-1 ring-black/5">
        <button onClick={onOpen} className="block h-full w-full" aria-label={`Ver detalles de ${p.name}`}>
          <ProductImage src={p.image_url} alt={p.name} className={`h-full w-full transition duration-500 group-hover:scale-105 ${soldOut ? "opacity-50 grayscale" : ""}`} />
        </button>
        <Availability product={p} className="pointer-events-none absolute left-2 top-2" />
        {!soldOut && (
          <button
            onClick={add}
            disabled={maxed}
            aria-label={`Agregar ${p.name} al carrito`}
            className="absolute bottom-2 right-2 grid h-10 w-10 place-items-center rounded-full bg-white text-neutral-900 shadow-lg shadow-black/10 transition active:scale-90 disabled:opacity-50"
          >
            {inCart > 0 ? <span className="text-sm font-bold">{inCart}</span> : <Plus className="h-5 w-5" />}
          </button>
        )}
      </div>
      <button onClick={onOpen} className="mt-2 block w-full space-y-0.5 px-0.5 text-left">
        <p className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${CATEGORY_STYLES[p.category] ?? "bg-neutral-100 text-neutral-600"}`}>
          {p.category}
        </p>
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-neutral-800">{p.name}</h3>
        <p className="text-xs text-neutral-500">Talla: {p.size}</p>
        <p className="pt-0.5 text-base font-semibold">{formatUSD(p.price)}</p>
      </button>
    </article>
  );
}

function QuickView({ product, onClose }: { product: Product | null; onClose: () => void }) {
  return (
    <Drawer open={!!product} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent className="mx-auto max-h-[92dvh] max-w-lg rounded-t-3xl">
        {product && <QuickViewBody product={product} onClose={onClose} />}
      </DrawerContent>
    </Drawer>
  );
}

function QuickViewBody({ product: p, onClose }: { product: Product; onClose: () => void }) {
  const { add, inCart, maxed } = useAddState(p);
  const { setOpen } = useCart();
  const waUrl = useWhatsApp();
  const soldOut = isSoldOut(p);
  const msg = [
    `¡Hola ${STORE_NAME}! Me interesa este producto:`,
    "",
    `• ${p.name}`,
    `• Talla: ${p.size}`,
    `• Precio: ${formatUSD(p.price)}`,
    "",
    soldOut ? "¿Volverá a estar disponible?" : "¿Sigue disponible?",
  ].join("\n");

  return (
    <div className="overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-2">
      <div className="relative mx-auto aspect-[4/5] max-h-[46dvh] overflow-hidden rounded-2xl bg-neutral-100">
        <ProductImage src={p.image_url} alt={p.name} className={`h-full w-full ${soldOut ? "opacity-60 grayscale" : ""}`} />
        <Availability product={p} className="absolute left-3 top-3" />
        <button onClick={onClose} aria-label="Cerrar" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-4 space-y-1">
        <p className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${CATEGORY_STYLES[p.category] ?? "bg-neutral-100 text-neutral-600"}`}>
          {p.category}
        </p>
        <DrawerTitle className="text-lg font-semibold leading-snug text-neutral-900">{p.name}</DrawerTitle>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-2xl font-semibold tracking-tight">{formatUSD(p.price)}</span>
          <span className="text-sm text-neutral-500">
            Talla: <b className="font-medium text-neutral-800">{p.size}</b>
          </span>
        </div>
        {!soldOut && <p className="text-xs text-neutral-500">{p.stock} disponible{p.stock === 1 ? "" : "s"} · entrega inmediata</p>}
        <DrawerDescription className="pt-2 text-sm leading-relaxed text-neutral-600">
          {p.description || "Producto disponible para entrega inmediata. Escríbenos si tienes dudas."}
        </DrawerDescription>
      </div>
      <div className="mt-5 grid gap-2">
        {!soldOut &&
          (inCart > 0 ? (
            <button
              onClick={() => {
                onClose();
                setOpen(true);
              }}
              className="btn-primary h-12 w-full"
            >
              <Check className="h-4 w-4" /> En tu carrito ({inCart}) · Ver carrito
            </button>
          ) : (
            <button onClick={add} disabled={maxed} className="btn-primary h-12 w-full">
              <ShoppingBag className="h-4 w-4" /> Agregar al carrito
            </button>
          ))}
        {!soldOut && inCart > 0 && !maxed && (
          <button onClick={add} className="btn-ghost h-11 w-full">
            <Plus className="h-4 w-4" /> Agregar otro
          </button>
        )}
        <a
          href={waUrl(msg)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-semibold text-white transition active:scale-[0.98]"
        >
          <MessageCircle className="h-5 w-5" /> {soldOut ? "Preguntar por WhatsApp" : "Comprar por WhatsApp"}
        </a>
      </div>
    </div>
  );
}

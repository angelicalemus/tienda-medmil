"use client";

import { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { CATEGORIES, formatUSD } from "@/lib/config";
import type { Product } from "@/lib/types";
import { useCart } from "./cart-context";
import { ProductImage } from "./product-image";

const CATEGORY_STYLES: Record<string, string> = {
  Ropa: "bg-rose-50 text-rose-700",
  Accesorios: "bg-amber-50 text-amber-700",
  Hogar: "bg-sky-50 text-sky-700",
  Belleza: "bg-fuchsia-50 text-fuchsia-700",
};

export function Catalog({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("Todas");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => category === "Todas" || p.category === category)
      .filter((p) => !q || `${p.name} ${p.size} ${p.category}`.toLowerCase().includes(q))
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
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function isSoldOut(p: Product) {
  return p.is_sold_out || p.stock <= 0;
}

function ProductCard({ product: p }: { product: Product }) {
  const { add, items } = useCart();
  const soldOut = isSoldOut(p);
  const inCart = items.find((i) => i.id === p.id)?.qty ?? 0;
  const maxed = p.stock > 0 && inCart >= p.stock;

  return (
    <article className="group">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-neutral-100">
        <ProductImage src={p.image_url} alt={p.name} className={`h-full w-full transition duration-500 group-hover:scale-105 ${soldOut ? "opacity-50 grayscale" : ""}`} />
        <span className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-[11px] font-semibold ${CATEGORY_STYLES[p.category] ?? "bg-white text-neutral-700"}`}>
          {p.category}
        </span>
        {soldOut ? (
          <span className="absolute inset-x-2 bottom-2 rounded-full bg-neutral-900/80 py-1.5 text-center text-xs font-semibold uppercase tracking-wide text-white">
            Agotado
          </span>
        ) : (
          <button
            onClick={() => add(p)}
            disabled={maxed}
            aria-label={`Agregar ${p.name} al carrito`}
            className="absolute bottom-2 right-2 grid h-10 w-10 place-items-center rounded-full bg-white text-neutral-900 shadow-lg shadow-black/10 transition active:scale-90 disabled:opacity-50"
          >
            {inCart > 0 ? <span className="text-sm font-bold">{inCart}</span> : <Plus className="h-5 w-5" />}
          </button>
        )}
      </div>
      <div className="mt-2 space-y-0.5 px-0.5">
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-neutral-800">{p.name}</h3>
        <p className="text-xs text-neutral-500">
          Talla: {p.size}
          {!soldOut && p.stock > 0 && p.stock <= 2 && <span className="ml-1.5 font-medium text-rose-600">· ¡Últimas {p.stock}!</span>}
        </p>
        <p className="pt-0.5 text-base font-semibold">{formatUSD(p.price)}</p>
      </div>
    </article>
  );
}

"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useFormState } from "react-dom";
import { Check, ImagePlus, Minus, Plus, Trash, Ban } from "lucide-react";
import { createProduct, deleteProduct, setSoldOut, setStock } from "@/app/actions/admin";
import { CATEGORIES, formatUSD } from "@/lib/config";
import type { Product } from "@/lib/types";
import { ProductImage } from "../product-image";
import { FormMessage, SubmitButton } from "./submit-button";

export function ProductsAdmin({ products }: { products: Product[] }) {
  const available = products.filter((p) => !p.is_sold_out && p.stock > 0).length;
  return (
    <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <ProductForm />
      <section className="card">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-semibold">Productos ({products.length})</h2>
          <span className="text-xs text-neutral-500">{available} disponibles</span>
        </div>
        <ul className="divide-y divide-neutral-100">
          {products.map((p) => (
            <ProductRow key={p.id} p={p} />
          ))}
          {products.length === 0 && <li className="py-10 text-center text-sm text-neutral-500">Aún no hay productos.</li>}
        </ul>
      </section>
    </div>
  );
}

function ProductForm() {
  const [state, action] = useFormState(createProduct, {});
  const formRef = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setPreview(null);
    }
  }, [state]);

  return (
    <form ref={formRef} action={action} className="card space-y-4 self-start">
      <h2 className="font-semibold">Nuevo producto</h2>
      <label className="relative grid aspect-[4/3] cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 text-neutral-400 transition hover:border-neutral-400">
        {preview ? (
          <img src={preview} alt="Vista previa" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-1 text-sm">
            <ImagePlus className="h-7 w-7" />
            Subir foto
          </span>
        )}
        <input
          type="file"
          name="image"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setPreview(f ? URL.createObjectURL(f) : null);
          }}
        />
      </label>
      <input name="name" required placeholder="Nombre del producto" className="input" />
      <div className="grid grid-cols-2 gap-3">
        <input name="size" placeholder="Talla (ej. M)" className="input" />
        <select name="category" required defaultValue="" className="input">
          <option value="" disabled>
            Categoría
          </option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-neutral-400">$</span>
          <input name="price" required inputMode="decimal" placeholder="Precio" className="input pl-8" />
        </div>
        <input name="stock" type="number" min={0} defaultValue={1} placeholder="Stock" className="input" aria-label="Stock" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">Publicar producto</SubmitButton>
    </form>
  );
}

function ProductRow({ p }: { p: Product }) {
  const [pending, start] = useTransition();
  const soldOut = p.is_sold_out || p.stock <= 0;
  return (
    <li className={`flex gap-3 py-3 ${pending ? "opacity-50" : ""}`}>
      <ProductImage src={p.image_url} alt={p.name} className="h-20 w-16 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-1 text-sm font-medium">{p.name}</p>
          <span className="shrink-0 text-sm font-semibold">{formatUSD(p.price)}</span>
        </div>
        <p className="text-xs text-neutral-500">
          {p.category} · Talla {p.size}
          {soldOut && <span className="ml-1.5 rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">Agotado</span>}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <div className="flex h-9 items-center rounded-full border border-neutral-200 text-xs">
            <button disabled={pending || p.stock <= 0} onClick={() => start(() => setStock(p.id, p.stock - 1))} className="grid h-full w-8 place-items-center disabled:opacity-30" aria-label="Restar stock">
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-12 text-center font-medium">Stock {p.stock}</span>
            <button disabled={pending} onClick={() => start(() => setStock(p.id, p.stock + 1))} className="grid h-full w-8 place-items-center" aria-label="Sumar stock">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            disabled={pending || (p.is_sold_out && p.stock <= 0)}
            onClick={() => start(() => setSoldOut(p.id, !p.is_sold_out))}
            className="btn-ghost"
            title={p.is_sold_out && p.stock <= 0 ? "Suma stock para volver a publicarlo" : undefined}
          >
            {p.is_sold_out ? <Check className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
            {p.is_sold_out ? "Disponible" : "Agotado"}
          </button>
          <button
            disabled={pending}
            onClick={() => confirm(`¿Eliminar "${p.name}"?`) && start(() => deleteProduct(p.id))}
            className="btn-ghost text-rose-600 hover:bg-rose-50"
            aria-label="Eliminar"
          >
            <Trash className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </li>
  );
}

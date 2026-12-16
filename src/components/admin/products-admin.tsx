"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Check, ImagePlus, Minus, Pencil, Plus, Trash, Ban } from "lucide-react";
import { createProduct, deleteProduct, editProduct, setSoldOut, setStock } from "@/app/actions/admin";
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

function ProductForm({ product, onDone }: { product?: Product; onDone?: () => void }) {
  const [state, action] = useActionState(product ? editProduct.bind(null, product.id) : createProduct, {});
  const formRef = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState<string | null>(product?.image_url ?? null);

  useEffect(() => {
    if (!state.ok) return;
    if (onDone) return onDone();
    formRef.current?.reset();
    setPreview(null);
  }, [state, onDone]);

  return (
    <form ref={formRef} action={action} className={`space-y-4 self-start ${product ? "rounded-2xl bg-neutral-50 p-3" : "card"}`}>
      <h2 className="font-semibold">{product ? "Editar producto" : "Nuevo producto"}</h2>
      <label className="relative grid aspect-[4/3] cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 text-neutral-400 transition hover:border-neutral-400">
        {preview ? (
          <>
            <img src={preview} alt="Vista previa" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-neutral-700 shadow">Cambiar foto</span>
          </>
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
            setPreview(f ? URL.createObjectURL(f) : product?.image_url ?? null);
          }}
        />
      </label>
      <input name="name" required defaultValue={product?.name} placeholder="Nombre del producto" className="input" />
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="mb-1 block text-[11px] font-medium text-neutral-500">Talla</span>
          <input name="size" defaultValue={product?.size} placeholder="Ej. M o Única" className="input" />
        </label>
        <label>
          <span className="mb-1 block text-[11px] font-medium text-neutral-500">Categoría</span>
          <select name="category" required defaultValue={product?.category ?? ""} className="input">
            <option value="" disabled>
              Elegir…
            </option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-[11px] font-medium text-neutral-500">Precio (USD)</span>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-neutral-400">$</span>
            <input name="price" required inputMode="decimal" defaultValue={product?.price} placeholder="0.00" className="input pl-8" />
          </div>
        </label>
        <label>
          <span className="mb-1 block text-[11px] font-medium text-neutral-500">Stock</span>
          <input name="stock" type="number" min={0} defaultValue={product?.stock ?? 1} className="input" />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-[11px] font-medium text-neutral-500">Descripción</span>
        <textarea
          name="description"
          rows={3}
          maxLength={600}
          defaultValue={product?.description ?? ""}
          placeholder="Material, medidas, cómo queda…"
          className="input h-auto py-3"
        />
      </label>
      <FormMessage state={state} />
      <div className="flex gap-2">
        {onDone && (
          <button type="button" onClick={onDone} className="btn-primary flex-1 bg-white text-neutral-900 ring-1 ring-neutral-200">
            Cancelar
          </button>
        )}
        <SubmitButton className="btn-primary flex-1">{product ? "Guardar cambios" : "Publicar producto"}</SubmitButton>
      </div>
    </form>
  );
}

function ProductRow({ p }: { p: Product }) {
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const soldOut = p.is_sold_out || p.stock <= 0;
  if (editing) {
    return (
      <li className="py-3">
        <ProductForm product={p} onDone={() => setEditing(false)} />
      </li>
    );
  }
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
          <button disabled={pending} onClick={() => setEditing(true)} className="btn-ghost">
            <Pencil className="h-3.5 w-3.5" /> Editar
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

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE, verifySessionToken } from "@/lib/auth";
import { CATEGORIES, ORDER_STATUSES, PLATFORMS } from "@/lib/config";
import {
  insertOrder,
  insertProduct,
  removeOrder,
  removeProduct,
  replaceRates,
  updateOrder,
  updateProduct,
  uploadProductImage,
  type OrderInput,
  type RateInput,
} from "@/lib/data";
import type { ActionState, OrderStatus } from "@/lib/types";

async function requireAdmin() {
  if (!(await verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value))) {
    throw new Error("No autorizado");
  }
}

function refresh() {
  revalidatePath("/", "layout");
}

const num = (v: FormDataEntryValue | null) => {
  const n = Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
};
const str = (v: FormDataEntryValue | null) => String(v ?? "").trim();

const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Ocurrió un error");

// ---------- Auth ----------
export async function login(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!process.env.ADMIN_PASSWORD) return { error: "ADMIN_PASSWORD no está configurada en el servidor" };
  if (!(await checkPassword(str(fd.get("password"))))) return { error: "Contraseña incorrecta" };
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

// ---------- Products ----------
export async function createProduct(_: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const name = str(fd.get("name"));
    const size = str(fd.get("size")) || "Única";
    const category = str(fd.get("category"));
    const price = num(fd.get("price"));
    const stock = Math.max(0, Math.floor(num(fd.get("stock")) || 0));
    if (!name) return { error: "Escribe el nombre del producto" };
    if (!Number.isFinite(price) || price <= 0) return { error: "Ingresa un precio válido" };
    if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) return { error: "Elige una categoría" };

    const file = fd.get("image");
    let image_url: string | null = null;
    if (file instanceof File && file.size > 0) {
      if (!file.type.startsWith("image/")) return { error: "El archivo debe ser una imagen" };
      if (file.size > 5 * 1024 * 1024) return { error: "La imagen debe pesar menos de 5 MB" };
      image_url = await uploadProductImage(file);
    }

    await insertProduct({ name, size, category, price, stock, image_url, is_sold_out: stock === 0 });
    refresh();
    return { ok: true, message: "Producto publicado" };
  } catch (e) {
    return { error: errMsg(e) };
  }
}

export async function setSoldOut(id: string, soldOut: boolean) {
  await requireAdmin();
  await updateProduct(id, { is_sold_out: soldOut });
  refresh();
}

export async function setStock(id: string, stock: number) {
  await requireAdmin();
  const s = Math.max(0, Math.floor(stock));
  await updateProduct(id, { stock: s, ...(s === 0 ? { is_sold_out: true } : {}) });
  refresh();
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await removeProduct(id);
  refresh();
}

// ---------- Orders ----------
function parseOrder(fd: FormData): OrderInput | string {
  const customer_name = str(fd.get("customer_name"));
  const platform = str(fd.get("platform"));
  const description = str(fd.get("description"));
  const cycle = str(fd.get("cycle")) || null;
  const total = num(fd.get("total"));
  const deposit = num(fd.get("deposit") || "0");
  const status = (str(fd.get("status")) || "pendiente") as OrderStatus;
  if (!customer_name) return "Escribe el nombre de la clienta";
  if (!PLATFORMS.includes(platform as (typeof PLATFORMS)[number])) return "Elige la plataforma";
  if (!Number.isFinite(total) || total < 0) return "Total inválido";
  if (!Number.isFinite(deposit) || deposit < 0) return "Anticipo inválido";
  if (deposit > total) return "El anticipo no puede ser mayor al total";
  if (!ORDER_STATUSES.some((s) => s.value === status)) return "Estado inválido";
  return { customer_name, platform, description, cycle, total, deposit, status };
}

export async function createOrder(_: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const parsed = parseOrder(fd);
    if (typeof parsed === "string") return { error: parsed };
    await insertOrder(parsed);
    refresh();
    return { ok: true, message: "Pedido registrado" };
  } catch (e) {
    return { error: errMsg(e) };
  }
}

export async function editOrder(id: string, _: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const parsed = parseOrder(fd);
    if (typeof parsed === "string") return { error: parsed };
    await updateOrder(id, parsed);
    refresh();
    return { ok: true, message: "Pedido actualizado" };
  } catch (e) {
    return { error: errMsg(e) };
  }
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  await requireAdmin();
  if (!ORDER_STATUSES.some((s) => s.value === status)) throw new Error("Estado inválido");
  await updateOrder(id, { status });
  refresh();
}

export async function deleteOrder(id: string) {
  await requireAdmin();
  await removeOrder(id);
  refresh();
}

// ---------- Rates ----------
export async function saveRates(_: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const raw = JSON.parse(str(fd.get("rates")) || "[]") as RateInput[];
    const rates: RateInput[] = [];
    for (const r of raw) {
      const label = String(r.label ?? "").trim();
      const commission_percent = Number(r.commission_percent);
      const fixed_fee = Number(r.fixed_fee);
      if (!label) return { error: "Cada tipo de artículo necesita un nombre" };
      if (!Number.isFinite(commission_percent) || commission_percent < 0) return { error: `Comisión inválida en "${label}"` };
      if (!Number.isFinite(fixed_fee) || fixed_fee < 0) return { error: `Tarifa fija inválida en "${label}"` };
      rates.push({ id: r.id, label, commission_percent, fixed_fee });
    }
    await replaceRates(rates);
    refresh();
    return { ok: true, message: "Tarifas guardadas" };
  } catch (e) {
    return { error: errMsg(e) };
  }
}

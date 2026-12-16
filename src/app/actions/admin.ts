"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE, verifySessionToken } from "@/lib/auth";
import { CATEGORIES, DELIVERY_OPTIONS, inputToDeadline, ORDER_STATUSES, PLATFORMS } from "@/lib/config";
import {
  getProductById,
  insertOrder,
  removeProductImage,
  saveSettings as saveStoreSettings,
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
import type { ActionState, DeliveryMethod, OrderStatus } from "@/lib/types";
import type { NewProduct } from "@/lib/data";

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
type ProductFields = Omit<NewProduct, "image_url" | "is_sold_out">;

function parseProduct(fd: FormData): ProductFields | string {
  const name = str(fd.get("name"));
  const size = str(fd.get("size")) || "Única";
  const category = str(fd.get("category"));
  const description = str(fd.get("description")).slice(0, 600) || null;
  const price = num(fd.get("price"));
  const stock = Math.max(0, Math.floor(num(fd.get("stock")) || 0));
  if (!name) return "Escribe el nombre del producto";
  if (!Number.isFinite(price) || price <= 0) return "Ingresa un precio válido";
  if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) return "Elige una categoría";
  return { name, size, category, description, price, stock };
}

async function readImage(fd: FormData): Promise<string | null> {
  const file = fd.get("image");
  if (!(file instanceof File) || file.size === 0) return null;
  if (!file.type.startsWith("image/")) throw new Error("El archivo debe ser una imagen");
  if (file.size > 5 * 1024 * 1024) throw new Error("La imagen debe pesar menos de 5 MB");
  return uploadProductImage(file);
}

export async function createProduct(_: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const parsed = parseProduct(fd);
    if (typeof parsed === "string") return { error: parsed };
    const image_url = await readImage(fd);
    await insertProduct({ ...parsed, image_url, is_sold_out: parsed.stock === 0 });
    refresh();
    return { ok: true, message: "Producto publicado" };
  } catch (e) {
    return { error: errMsg(e) };
  }
}

export async function editProduct(id: string, _: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const parsed = parseProduct(fd);
    if (typeof parsed === "string") return { error: parsed };
    const current = await getProductById(id);
    if (!current) return { error: "El producto ya no existe" };
    const image_url = await readImage(fd);
    await updateProduct(id, {
      ...parsed,
      ...(image_url ? { image_url } : {}),
      is_sold_out: parsed.stock === 0 ? true : current.is_sold_out && current.stock === 0 ? false : current.is_sold_out,
    });
    if (image_url) await removeProductImage(current.image_url);
    refresh();
    return { ok: true, message: "Producto actualizado" };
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
  const phone = str(fd.get("phone")).replace(/[^\d+]/g, "").slice(0, 16) || null;
  const delivery_method = (str(fd.get("delivery_method")) || null) as DeliveryMethod | null;
  const delivery_note = str(fd.get("delivery_note")).slice(0, 200) || null;
  const shipping_fee = num(fd.get("shipping_fee") || "0");
  const ship = {
    recipient: str(fd.get("ship_recipient")).slice(0, 80),
    phone: str(fd.get("ship_phone")).slice(0, 20),
    department: str(fd.get("ship_department")).slice(0, 40),
    municipality: str(fd.get("ship_municipality")).slice(0, 60),
    address: str(fd.get("ship_address")).slice(0, 250),
    notes: str(fd.get("ship_notes")).slice(0, 200),
  };
  const shipping_details = delivery_method === "envio" && Object.values(ship).some(Boolean) ? ship : null;
  if (!customer_name) return "Escribe el nombre de la clienta";
  if (!PLATFORMS.includes(platform as (typeof PLATFORMS)[number])) return "Elige la plataforma";
  if (!Number.isFinite(total) || total < 0) return "Total inválido";
  if (!Number.isFinite(deposit) || deposit < 0) return "Anticipo inválido";
  if (!Number.isFinite(shipping_fee) || shipping_fee < 0) return "Costo de envío inválido";
  if (deposit > total + shipping_fee) return "El anticipo no puede ser mayor al total";
  if (!ORDER_STATUSES.some((s) => s.value === status)) return "Estado inválido";
  if (delivery_method && !DELIVERY_OPTIONS.some((d) => d.value === delivery_method)) return "Modalidad de entrega inválida";
  if (phone && phone.replace(/\D/g, "").length < 8) return "Teléfono inválido (8 dígitos)";
  return { customer_name, platform, description, cycle, total, deposit, status, phone, delivery_method, delivery_note, shipping_details, shipping_fee };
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

// ---------- Store settings ----------
export async function saveSettings(_: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const whatsapp_number = str(fd.get("whatsapp_number")).replace(/\D/g, "");
    const announcement = str(fd.get("announcement")).slice(0, 160) || null;
    const rawDeadline = str(fd.get("order_deadline"));
    const order_deadline = rawDeadline ? inputToDeadline(rawDeadline) : null;
    if (whatsapp_number.length < 8 || whatsapp_number.length > 15) {
      return { error: "Escribe el número con código de país, ej. 50372266902" };
    }
    if (rawDeadline && !order_deadline) return { error: "Fecha límite inválida" };
    await saveStoreSettings({ whatsapp_number, announcement, order_deadline });
    refresh();
    return { ok: true, message: "Ajustes guardados" };
  } catch (e) {
    return { error: errMsg(e) };
  }
}

import { randomUUID } from "crypto";
import { mockStore } from "./mock";
import { getReadClient, getWriteClient, isSupabaseConfigured, PRODUCT_BUCKET } from "./supabase";
import { WHATSAPP_NUMBER } from "./config";
import type { DeliveryMethod, Order, OrderStatus, Product, QuoteRate, ShippingDetails, StoreSettings } from "./types";

export const usingMockData = () => !isSupabaseConfigured();

const toProduct = (r: Record<string, unknown>): Product => ({
  id: String(r.id),
  name: String(r.name ?? ""),
  size: String(r.size ?? ""),
  price: Number(r.price ?? 0),
  stock: Number(r.stock ?? 0),
  category: String(r.category ?? ""),
  description: (r.description as string) || null,
  image_url: (r.image_url as string) || null,
  is_sold_out: Boolean(r.is_sold_out),
  created_at: String(r.created_at ?? ""),
});

const toOrder = (r: Record<string, unknown>): Order => {
  const total = Number(r.total ?? 0);
  const deposit = Number(r.deposit ?? 0);
  const shipping_fee = Number(r.shipping_fee ?? 0);
  return {
    id: String(r.id),
    customer_name: String(r.customer_name ?? ""),
    platform: String(r.platform ?? ""),
    description: String(r.description ?? ""),
    cycle: (r.cycle as string) || null,
    total,
    deposit,
    balance: Math.round((total + shipping_fee - deposit) * 100) / 100,
    status: (r.status as OrderStatus) ?? "pendiente",
    tracking_code: (r.tracking_code as string) || null,
    phone: (r.phone as string) || null,
    delivery_method: (r.delivery_method as DeliveryMethod) || null,
    delivery_note: (r.delivery_note as string) || null,
    shipping_details: (r.shipping_details as ShippingDetails) || null,
    shipping_fee,
    created_at: String(r.created_at ?? ""),
  };
};

const toRate = (r: Record<string, unknown>): QuoteRate => ({
  id: String(r.id),
  label: String(r.label ?? ""),
  commission_percent: Number(r.commission_percent ?? 0),
  fixed_fee: Number(r.fixed_fee ?? 0),
  sort_order: Number(r.sort_order ?? 0),
});

const byNewest = <T extends { created_at: string }>(a: T, b: T) => b.created_at.localeCompare(a.created_at);

// ---------- Products ----------
export async function getProducts(): Promise<Product[]> {
  if (usingMockData()) return [...mockStore().products].sort(byNewest);
  const { data, error } = await getReadClient().from("products").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(toProduct);
}

export type NewProduct = Omit<Product, "id" | "created_at">;

export async function insertProduct(input: NewProduct) {
  if (usingMockData()) {
    mockStore().products.unshift({ ...input, id: randomUUID(), created_at: new Date().toISOString() });
    return;
  }
  const { error } = await getWriteClient().from("products").insert(input);
  if (error) throw new Error(error.message);
}

export async function updateProduct(id: string, patch: Partial<NewProduct>) {
  if (usingMockData()) {
    const p = mockStore().products.find((x) => x.id === id);
    if (p) Object.assign(p, patch);
    return;
  }
  const { error } = await getWriteClient().from("products").update(patch).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function removeProduct(id: string) {
  if (usingMockData()) {
    const s = mockStore();
    s.products = s.products.filter((x) => x.id !== id);
    return;
  }
  const { data, error } = await getWriteClient().from("products").delete().eq("id", id).select("image_url").maybeSingle();
  if (error) throw new Error(error.message);
  await removeProductImage(data?.image_url ?? null);
}

export async function getProductById(id: string): Promise<Product | null> {
  if (usingMockData()) return mockStore().products.find((p) => p.id === id) ?? null;
  const { data, error } = await getReadClient().from("products").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toProduct(data) : null;
}

export async function removeProductImage(imageUrl: string | null) {
  const marker = `/object/public/${PRODUCT_BUCKET}/`;
  if (usingMockData() || !imageUrl?.includes(marker)) return;
  await getWriteClient().storage.from(PRODUCT_BUCKET).remove([decodeURIComponent(imageUrl.split(marker)[1])]);
}

export async function uploadProductImage(file: File): Promise<string> {
  const bytes = Buffer.from(await file.arrayBuffer());
  if (usingMockData()) return `data:${file.type || "image/jpeg"};base64,${bytes.toString("base64")}`;
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`;
  const client = getWriteClient();
  const { error } = await client.storage.from(PRODUCT_BUCKET).upload(path, bytes, {
    contentType: file.type || "image/jpeg",
    upsert: false,
  });
  if (error) throw new Error(`Error subiendo imagen: ${error.message}`);
  return client.storage.from(PRODUCT_BUCKET).getPublicUrl(path).data.publicUrl;
}

// ---------- Orders ----------
export async function getOrders(): Promise<Order[]> {
  if (usingMockData()) return mockStore().orders.map((o) => toOrder(o)).sort(byNewest);
  const { data, error } = await getReadClient().from("orders").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(toOrder);
}

export type OrderInput = Pick<
  Order,
  | "customer_name"
  | "platform"
  | "description"
  | "cycle"
  | "total"
  | "deposit"
  | "status"
  | "phone"
  | "delivery_method"
  | "delivery_note"
  | "shipping_details"
  | "shipping_fee"
>;

export async function insertOrder(input: OrderInput) {
  if (usingMockData()) {
    const s = mockStore();
    s.orderSeq += 1;
    const tracking_code = `MED-${String(s.orderSeq).padStart(3, "0")}`;
    s.orders.unshift(toOrder({ ...input, tracking_code, id: randomUUID(), created_at: new Date().toISOString() }));
    return;
  }
  const { error } = await getWriteClient().from("orders").insert(input);
  if (error) throw new Error(error.message);
}

export async function findOrderByCode(code: string): Promise<Order | null> {
  if (usingMockData()) return mockStore().orders.find((o) => o.tracking_code === code) ?? null;
  const { data, error } = await getWriteClient().from("orders").select("*").eq("tracking_code", code).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toOrder(data) : null;
}

export async function findOrdersByPhone(phone: string): Promise<Order[]> {
  const last8 = phone.replace(/\D/g, "").slice(-8);
  if (last8.length < 8) return [];
  if (usingMockData()) {
    return mockStore().orders.filter((o) => (o.phone ?? "").replace(/\D/g, "").endsWith(last8)).sort(byNewest).slice(0, 10);
  }
  const { data, error } = await getWriteClient()
    .from("orders")
    .select("*")
    .like("phone", `%${last8}`)
    .order("created_at", { ascending: false })
    .limit(10);
  if (error) throw new Error(error.message);
  return (data ?? []).map(toOrder);
}

export async function updateOrder(id: string, patch: Partial<OrderInput>) {
  if (usingMockData()) {
    const s = mockStore();
    s.orders = s.orders.map((o) => (o.id === id ? toOrder({ ...o, ...patch }) : o));
    return;
  }
  const { error } = await getWriteClient().from("orders").update(patch).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function removeOrder(id: string) {
  if (usingMockData()) {
    const s = mockStore();
    s.orders = s.orders.filter((o) => o.id !== id);
    return;
  }
  const { error } = await getWriteClient().from("orders").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------- Quote rates ----------
export async function getRates(): Promise<QuoteRate[]> {
  if (usingMockData()) return [...mockStore().rates].sort((a, b) => a.sort_order - b.sort_order);
  const { data, error } = await getReadClient().from("quote_rates").select("*").order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(toRate);
}

export type RateInput = { id?: string; label: string; commission_percent: number; fixed_fee: number };

export async function replaceRates(input: RateInput[]) {
  const rows: QuoteRate[] = input.map((r, i) => ({
    id: r.id && !r.id.startsWith("new-") ? r.id : randomUUID(),
    label: r.label,
    commission_percent: r.commission_percent,
    fixed_fee: r.fixed_fee,
    sort_order: i + 1,
  }));
  if (usingMockData()) {
    mockStore().rates = rows;
    return;
  }
  const client = getWriteClient();
  const ids = rows.map((r) => r.id);
  const del = client.from("quote_rates").delete();
  const { error: delError } = ids.length
    ? await del.not("id", "in", `(${ids.join(",")})`)
    : await del.neq("id", "00000000-0000-0000-0000-000000000000");
  if (delError) throw new Error(delError.message);
  if (rows.length) {
    const { error } = await client.from("quote_rates").upsert(rows);
    if (error) throw new Error(error.message);
  }
}

// ---------- Store settings ----------
const DEFAULT_SETTINGS: StoreSettings = { whatsapp_number: WHATSAPP_NUMBER, announcement: null, order_deadline: null };

export async function getSettings(): Promise<StoreSettings> {
  if (usingMockData()) return { ...mockStore().settings };
  const { data, error } = await getReadClient().from("store_settings").select("*").eq("id", 1).maybeSingle();
  if (error || !data) return DEFAULT_SETTINGS;
  return {
    whatsapp_number: String(data.whatsapp_number || WHATSAPP_NUMBER),
    announcement: data.announcement || null,
    order_deadline: data.order_deadline || null,
  };
}

export async function saveSettings(input: StoreSettings) {
  if (usingMockData()) {
    mockStore().settings = { ...input };
    return;
  }
  const { error } = await getWriteClient()
    .from("store_settings")
    .upsert({ id: 1, ...input, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

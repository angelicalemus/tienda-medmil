import { SAMPLE_PRODUCTS } from "./sample-products";
import type { Order, Product, QuoteRate, StoreSettings } from "./types";

type Store = { products: Product[]; orders: Order[]; orderSeq: number; rates: QuoteRate[]; settings: StoreSettings };

const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();

function seed(): Store {
  const products: Product[] = SAMPLE_PRODUCTS.map((p, i) => ({ ...p, id: `p${i + 1}`, created_at: daysAgo(i) }));
  type Seed = Omit<Order, "balance" | "phone" | "delivery_method" | "delivery_note" | "shipping_details" | "shipping_fee"> & Partial<Order>;
  const mk = (o: Seed): Order => {
    const shipping_fee = o.shipping_fee ?? 0;
    return { phone: null, delivery_method: null, delivery_note: null, shipping_details: null, ...o, shipping_fee, balance: o.total + shipping_fee - o.deposit };
  };
  const orders: Order[] = [
    mk({ id: "o1", customer_name: "Karla Martínez", platform: "SHEIN", description: "2 vestidos talla M + cinturón", cycle: "Ciclo Diciembre 1", total: 45, deposit: 20, status: "pendiente", tracking_code: "MED-001", phone: "70001111", delivery_method: "santa_ana", created_at: daysAgo(1) }),
    mk({ id: "o2", customer_name: "Andrea López", platform: "Temu", description: "Organizador de zapatos, lámpara", cycle: "Ciclo Diciembre 1", total: 32.5, deposit: 15, status: "pedido", tracking_code: "MED-002", phone: "70002222", delivery_method: "envio", delivery_note: "Paquetería C807", shipping_details: { recipient: "Andrea López", phone: "7000-2222", department: "Chalatenango", municipality: "Chalatenango", address: "Barrio El Centro, 2a calle poniente, frente al parque", notes: "Llamar antes de entregar" }, shipping_fee: 4, created_at: daysAgo(3) }),
    mk({ id: "o3", customer_name: "Sofía Hernández", platform: "SHEIN", description: "Conjunto deportivo talla S", cycle: "Ciclo Noviembre 2", total: 28, deposit: 28, status: "en_camino", tracking_code: "MED-003", delivery_method: "metapan", created_at: daysAgo(9) }),
    mk({ id: "o4", customer_name: "Daniela Rivas", platform: "SHEIN", description: "Bolso + 3 blusas", cycle: "Ciclo Noviembre 2", total: 51, deposit: 25, status: "listo", tracking_code: "MED-004", delivery_method: "santa_ana", created_at: daysAgo(12) }),
    mk({ id: "o5", customer_name: "Gabriela Cruz", platform: "Temu", description: "Set de cocina", cycle: "Ciclo Noviembre 1", total: 19.99, deposit: 19.99, status: "entregado", tracking_code: "MED-005", delivery_method: "metapan", created_at: daysAgo(20) }),
  ];
  const rates: QuoteRate[] = [
    { id: "r1", label: "Ropa ligera", commission_percent: 30, fixed_fee: 2, sort_order: 1 },
    { id: "r2", label: "Zapatos / Bolsos", commission_percent: 30, fixed_fee: 5, sort_order: 2 },
    { id: "r3", label: "Hogar pesado", commission_percent: 35, fixed_fee: 8, sort_order: 3 },
    { id: "r4", label: "Belleza / Accesorios pequeños", commission_percent: 25, fixed_fee: 1.5, sort_order: 4 },
  ];
  const settings: StoreSettings = {
    whatsapp_number: "50372266902",
    announcement: "Aparta tu encargo con el 50 % de anticipo.",
    order_deadline: new Date(Date.now() + 3.5 * 86400000).toISOString(),
  };
  return { products, orders, orderSeq: orders.length, rates, settings };
}

const g = globalThis as unknown as { __mockStore?: Store };

export function mockStore(): Store {
  if (!g.__mockStore) g.__mockStore = seed();
  return g.__mockStore;
}

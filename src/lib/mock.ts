import { SAMPLE_PRODUCTS } from "./sample-products";
import type { Order, Product, QuoteRate, StoreSettings } from "./types";

type Store = { products: Product[]; orders: Order[]; rates: QuoteRate[]; settings: StoreSettings };

const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();

function seed(): Store {
  const products: Product[] = SAMPLE_PRODUCTS.map((p, i) => ({ ...p, id: `p${i + 1}`, created_at: daysAgo(i) }));
  const mk = (o: Omit<Order, "balance">): Order => ({ ...o, balance: o.total - o.deposit });
  const orders: Order[] = [
    mk({ id: "o1", customer_name: "Karla Martínez", platform: "SHEIN", description: "2 vestidos talla M + cinturón", cycle: "Ciclo Diciembre 1", total: 45, deposit: 20, status: "pendiente", tracking_code: "K7M2QA", created_at: daysAgo(1) }),
    mk({ id: "o2", customer_name: "Andrea López", platform: "Temu", description: "Organizador de zapatos, lámpara", cycle: "Ciclo Diciembre 1", total: 32.5, deposit: 15, status: "pedido", tracking_code: "T4P9XD", created_at: daysAgo(3) }),
    mk({ id: "o3", customer_name: "Sofía Hernández", platform: "SHEIN", description: "Conjunto deportivo talla S", cycle: "Ciclo Noviembre 2", total: 28, deposit: 28, status: "en_camino", tracking_code: "S8H3NC", created_at: daysAgo(9) }),
    mk({ id: "o4", customer_name: "Daniela Rivas", platform: "SHEIN", description: "Bolso + 3 blusas", cycle: "Ciclo Noviembre 2", total: 51, deposit: 25, status: "listo", tracking_code: "D5R6WL", created_at: daysAgo(12) }),
    mk({ id: "o5", customer_name: "Gabriela Cruz", platform: "Temu", description: "Set de cocina", cycle: "Ciclo Noviembre 1", total: 19.99, deposit: 19.99, status: "entregado", tracking_code: "G2C7VE", created_at: daysAgo(20) }),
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
    next_order_date: new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10),
  };
  return { products, orders, rates, settings };
}

const g = globalThis as unknown as { __mockStore?: Store };

export function mockStore(): Store {
  if (!g.__mockStore) g.__mockStore = seed();
  return g.__mockStore;
}

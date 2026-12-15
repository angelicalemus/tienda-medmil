import type { Order, Product, QuoteRate } from "./types";

type Store = { products: Product[]; orders: Order[]; rates: QuoteRate[] };

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=600&h=750&fit=crop&auto=format&q=75`;
const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();

function seed(): Store {
  const products: Product[] = [
    { id: "p1", name: "Blusa satinada manga globo", size: "S / M", price: 14.5, stock: 3, category: "Ropa", image_url: img("1564257631407-4deb1f99d992"), is_sold_out: false, created_at: daysAgo(1) },
    { id: "p2", name: "Vestido midi floral", size: "M", price: 22, stock: 1, category: "Ropa", image_url: img("1572804013309-59a88b7e92f1"), is_sold_out: false, created_at: daysAgo(2) },
    { id: "p3", name: "Jeans wide leg tiro alto", size: "28 / 30", price: 24.99, stock: 2, category: "Ropa", image_url: img("1542272604-787c3835535d"), is_sold_out: false, created_at: daysAgo(3) },
    { id: "p4", name: "Bolso bandolera acolchado", size: "Única", price: 18, stock: 4, category: "Accesorios", image_url: img("1584917865442-de89df76afd3"), is_sold_out: false, created_at: daysAgo(3) },
    { id: "p5", name: "Set de aretes dorados (6 pares)", size: "Única", price: 7.5, stock: 6, category: "Accesorios", image_url: img("1535632066927-ab7c9ab60908"), is_sold_out: false, created_at: daysAgo(4) },
    { id: "p6", name: "Lámpara LED de noche luna", size: "15 cm", price: 12, stock: 0, category: "Hogar", image_url: img("1513506003901-1e6a229e2d15"), is_sold_out: true, created_at: daysAgo(5) },
    { id: "p7", name: "Organizador acrílico de maquillaje", size: "Única", price: 15, stock: 2, category: "Hogar", image_url: img("1596462502278-27bfdc403348"), is_sold_out: false, created_at: daysAgo(6) },
    { id: "p8", name: "Kit de brochas (12 piezas)", size: "Única", price: 11.99, stock: 5, category: "Belleza", image_url: img("1512496015851-a90fb38ba796"), is_sold_out: false, created_at: daysAgo(6) },
    { id: "p9", name: "Tinta de labios matte", size: "Tono Rosé", price: 5.5, stock: 8, category: "Belleza", image_url: img("1556228578-8c89e6adf883"), is_sold_out: false, created_at: daysAgo(7) },
    { id: "p10", name: "Crop top básico acanalado", size: "S", price: 8, stock: 3, category: "Ropa", image_url: img("1618354691373-d851c5c3a990"), is_sold_out: false, created_at: daysAgo(8) },
  ];
  const mk = (o: Omit<Order, "balance">): Order => ({ ...o, balance: o.total - o.deposit });
  const orders: Order[] = [
    mk({ id: "o1", customer_name: "Karla Martínez", platform: "SHEIN", description: "2 vestidos talla M + cinturón", cycle: "Ciclo Diciembre 1", total: 45, deposit: 20, status: "pendiente", created_at: daysAgo(1) }),
    mk({ id: "o2", customer_name: "Andrea López", platform: "Temu", description: "Organizador de zapatos, lámpara", cycle: "Ciclo Diciembre 1", total: 32.5, deposit: 15, status: "pedido", created_at: daysAgo(3) }),
    mk({ id: "o3", customer_name: "Sofía Hernández", platform: "SHEIN", description: "Conjunto deportivo talla S", cycle: "Ciclo Noviembre 2", total: 28, deposit: 28, status: "en_camino", created_at: daysAgo(9) }),
    mk({ id: "o4", customer_name: "Daniela Rivas", platform: "SHEIN", description: "Bolso + 3 blusas", cycle: "Ciclo Noviembre 2", total: 51, deposit: 25, status: "listo", created_at: daysAgo(12) }),
    mk({ id: "o5", customer_name: "Gabriela Cruz", platform: "Temu", description: "Set de cocina", cycle: "Ciclo Noviembre 1", total: 19.99, deposit: 19.99, status: "entregado", created_at: daysAgo(20) }),
  ];
  const rates: QuoteRate[] = [
    { id: "r1", label: "Ropa ligera", commission_percent: 30, fixed_fee: 2, sort_order: 1 },
    { id: "r2", label: "Zapatos / Bolsos", commission_percent: 30, fixed_fee: 5, sort_order: 2 },
    { id: "r3", label: "Hogar pesado", commission_percent: 35, fixed_fee: 8, sort_order: 3 },
    { id: "r4", label: "Belleza / Accesorios pequeños", commission_percent: 25, fixed_fee: 1.5, sort_order: 4 },
  ];
  return { products, orders, rates };
}

const g = globalThis as unknown as { __mockStore?: Store };

export function mockStore(): Store {
  if (!g.__mockStore) g.__mockStore = seed();
  return g.__mockStore;
}

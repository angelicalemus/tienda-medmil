export type Product = {
  id: string;
  name: string;
  size: string;
  price: number;
  stock: number;
  category: string;
  image_url: string | null;
  is_sold_out: boolean;
  created_at: string;
};

export type OrderStatus = "pendiente" | "pedido" | "en_camino" | "listo" | "entregado";

export type Order = {
  id: string;
  customer_name: string;
  platform: string;
  description: string;
  cycle: string | null;
  total: number;
  deposit: number;
  balance: number;
  status: OrderStatus;
  created_at: string;
};

export type QuoteRate = {
  id: string;
  label: string;
  commission_percent: number;
  fixed_fee: number;
  sort_order: number;
};

export type ActionState = { ok?: boolean; error?: string; message?: string };

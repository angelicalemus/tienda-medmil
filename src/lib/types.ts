export type Product = {
  id: string;
  name: string;
  size: string;
  price: number;
  stock: number;
  category: string;
  description: string | null;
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
  tracking_code: string | null;
  created_at: string;
};

export type QuoteRate = {
  id: string;
  label: string;
  commission_percent: number;
  fixed_fee: number;
  sort_order: number;
};

export type StoreSettings = {
  whatsapp_number: string;
  announcement: string | null;
  next_order_date: string | null;
};

export type ActionState = { ok?: boolean; error?: string; message?: string };

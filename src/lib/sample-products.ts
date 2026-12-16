import type { Product } from "./types";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=800&h=1000&fit=crop&auto=format&q=75`;

export type SampleProduct = Omit<Product, "id" | "created_at">;

// Mismos productos que supabase/seed.sql
export const SAMPLE_PRODUCTS: SampleProduct[] = [
  {
    name: "Vestido midi floral con cinturón",
    size: "M",
    price: 22,
    stock: 2,
    category: "Ropa",
    description: "Vestido rojo con estampado floral, manga corta y cinturón a juego. Tela ligera y fresca, ideal para salidas de día.",
    image_url: img("1572804013309-59a88b7e92f1"),
    is_sold_out: false,
  },
  {
    name: "Blusa blanca bordada de flores",
    size: "S / M",
    price: 14.5,
    stock: 3,
    category: "Ropa",
    description: "Blusa de botones con bordado floral en tonos pastel. Se puede usar suelta o anudada a la cintura.",
    image_url: img("1564257631407-4deb1f99d992"),
    is_sold_out: false,
  },
  {
    name: "Bolso de mano estructurado",
    size: "Única",
    price: 24,
    stock: 1,
    category: "Accesorios",
    description: "Bolso rojo de acabado charol con asa superior, correa larga desmontable y broche metálico. 25 × 18 cm.",
    image_url: img("1584917865442-de89df76afd3"),
    is_sold_out: false,
  },
  {
    name: "Audífonos inalámbricos con estuche",
    size: "Única",
    price: 16.99,
    stock: 5,
    category: "Tecnología",
    description: "Audífonos Bluetooth 5.3 con estuche de carga, hasta 20 h de batería y controles táctiles. Incluye llavero.",
    image_url: img("1590658268037-6bf12165a8df"),
    is_sold_out: false,
  },
  {
    name: "Smartwatch deportivo",
    size: "Única",
    price: 29.99,
    stock: 2,
    category: "Tecnología",
    description: "Reloj inteligente con pantalla táctil, monitor de ritmo cardiaco, pasos y notificaciones del celular.",
    image_url: img("1546868871-7041f2a55e12"),
    is_sold_out: false,
  },
  {
    name: "Lámpara colgante minimalista",
    size: "Ø 22 cm",
    price: 19,
    stock: 0,
    category: "Hogar",
    description: "Lámpara de techo metálica en gris mate. Ideal para cocina, comedor o escritorio. Foco no incluido.",
    image_url: img("1513506003901-1e6a229e2d15"),
    is_sold_out: true,
  },
];

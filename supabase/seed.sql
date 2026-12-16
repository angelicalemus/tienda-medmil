-- Medmil Store · Productos de ejemplo (opcional)
-- Ejecuta en Supabase → SQL Editor → Run después de schema.sql. Puedes editarlos o borrarlos desde /admin.

insert into public.products (name, size, price, stock, category, description, image_url, is_sold_out) values
  ('Vestido midi floral con cinturón', 'M', 22, 2, 'Ropa', 'Vestido rojo con estampado floral, manga corta y cinturón a juego. Tela ligera y fresca, ideal para salidas de día.', 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&h=1000&fit=crop&auto=format&q=75', false),
  ('Blusa blanca bordada de flores', 'S / M', 14.5, 3, 'Ropa', 'Blusa de botones con bordado floral en tonos pastel. Se puede usar suelta o anudada a la cintura.', 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=800&h=1000&fit=crop&auto=format&q=75', false),
  ('Bolso de mano estructurado', 'Única', 24, 1, 'Accesorios', 'Bolso rojo de acabado charol con asa superior, correa larga desmontable y broche metálico. 25 × 18 cm.', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&h=1000&fit=crop&auto=format&q=75', false),
  ('Audífonos inalámbricos con estuche', 'Única', 16.99, 5, 'Tecnología', 'Audífonos Bluetooth 5.3 con estuche de carga, hasta 20 h de batería y controles táctiles. Incluye llavero.', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&h=1000&fit=crop&auto=format&q=75', false),
  ('Smartwatch deportivo', 'Única', 29.99, 2, 'Tecnología', 'Reloj inteligente con pantalla táctil, monitor de ritmo cardiaco, pasos y notificaciones del celular.', 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&h=1000&fit=crop&auto=format&q=75', false),
  ('Lámpara colgante minimalista', 'Ø 22 cm', 19, 0, 'Hogar', 'Lámpara de techo metálica en gris mate. Ideal para cocina, comedor o escritorio. Foco no incluido.', 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&h=1000&fit=crop&auto=format&q=75', true);

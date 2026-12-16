<p align="center">
  <img src="public/brand/medmil-logo.png" width="96" alt="Medmil Store" />
</p>

# Medmil Store

Tienda web **mobile-first** para vender productos de entrega inmediata y gestionar encargos de **SHEIN y Temu** en El Salvador. Está pensada para abrirse desde enlaces de TikTok e Instagram: la clienta compra, cotiza o rastrea su pedido en segundos y todo termina en WhatsApp con un mensaje listo para enviar.

**Stack:** Next.js 15 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS v4 · [@caeher/meridian-ui](https://www.npmjs.com/package/@caeher/meridian-ui) · Lucide · Supabase (Postgres + Storage).

<p>
  <img src="docs/screenshots/tienda.png" width="200" alt="Portada y catálogo" />
  <img src="docs/screenshots/entregas.png" width="200" alt="Entregas y envíos" />
  <img src="docs/screenshots/cotizador.png" width="200" alt="Cotizador SHEIN / Temu" />
  <img src="docs/screenshots/envio-nacional.png" width="200" alt="Datos de guía para envío nacional" />
</p>
<p>
  <img src="docs/screenshots/rastreo.png" width="200" alt="Rastrea tu pedido" />
  <img src="docs/screenshots/admin-metricas.png" width="200" alt="Panel: métricas" />
  <img src="docs/screenshots/admin-pedidos.png" width="200" alt="Panel: pedidos" />
  <img src="docs/screenshots/comprobante.png" width="200" alt="Comprobante de pedido" />
</p>
<p>
  <img src="docs/screenshots/escritorio.png" width="820" alt="Vista de escritorio" />
</p>

## Funcionalidades

### Tienda pública
- **Catálogo de entrega inmediata:** búsqueda, filtros por categoría, etiquetas de stock (Disponible / ¡Últimas N! / Agotado) y vista rápida con compra directa por WhatsApp.
- **Carrito persistente y checkout por WhatsApp:** mensaje prellenado con productos, tallas, total, nombre y modalidad de entrega.
- **Entregas y envíos:** puntos de entrega con horario (Metapán y Santa Ana) y envío nacional con formulario de datos para la guía (destinatario, teléfono, departamento, municipio, dirección y referencias).
- **Cotizador SHEIN / Temu:** calcula el precio final con una fórmula editable desde el panel y envía la cotización por WhatsApp.
- **Rastrea tu pedido:** búsqueda por código (`MED-001`) o teléfono, con barra de progreso, modalidad de entrega y saldo pendiente. No muestra direcciones ni teléfonos.
- **Banner de cierre de ciclo:** fecha límite del próximo pedido con cuenta regresiva en tiempo real.
- **Open Graph:** título, descripción e imagen de marca al compartir el enlace.

### Panel de administración (`/admin`)
- Protegido por contraseña (cookie httpOnly firmada con HMAC y middleware).
- **Métricas:** total vendido, total por cobrar, pedidos activos y productos en stock.
- **Catálogo (CRUD):** fotos en Supabase Storage, descripción, categoría, precio, stock y agotados.
- **Pedidos:** clienta, teléfono, plataforma, ciclo, modalidad de entrega, datos de guía, costo extra de envío, anticipo, saldo automático y estados por color (Cotizado → Confirmado → En camino → Listo para entrega → Entregado).
- **Comprobante:** tarjeta lista para capturar, copiar como texto o enviar por WhatsApp.
- **Ajustes:** número de WhatsApp, fecha límite del ciclo, anuncio y tarifas del cotizador.

### Detalles técnicos
- **Modo demo:** sin claves de Supabase funciona con datos de prueba en memoria.
- **Efectos de Meridian UI:** `WaveBackground`, `NoiseOverlay`, `BorderBeam` y confeti, respetando `prefers-reduced-motion`.

## Arquitectura

```
src/
  app/
    (shop)/            # Tienda pública: /, /cotizar, /seguimiento
    admin/             # Panel protegido: /admin, /admin/login
    actions/           # Server Actions (escrituras validadas en servidor)
  components/          # UI (carrito, cotizador, selector de entrega, panel…)
  lib/
    data.ts            # Capa de datos: Supabase o datos de prueba
    config.ts          # Entregas, estados, formato de moneda y fechas
    auth.ts            # Sesión admin firmada (HMAC)
supabase/              # schema.sql, migraciones, grants y seed
```

- Las lecturas y escrituras ocurren en el servidor (Server Components y Server Actions). La `service_role` key nunca llega al navegador.
- RLS en Supabase: el público solo puede leer productos y tarifas; los pedidos son privados y el rastreo se resuelve en el servidor.
- El saldo es una columna generada en Postgres: `total + shipping_fee − deposit`. Los códigos `MED-###` salen de una secuencia.

## Correr en local

```bash
npm install
cp .env.example .env.local   # completa los valores
npm run dev
```

Sin variables de Supabase la app corre en **modo demo** (los cambios se pierden al reiniciar).

## Configurar Supabase

1. Crea un proyecto en https://supabase.com.
2. En **SQL Editor → New query**, pega [`supabase/schema.sql`](supabase/schema.sql) y presiona **Run**. Crea las tablas `products`, `orders`, `quote_rates` y `store_settings`, las políticas RLS, los `grant` de la API y el bucket público `product-images`.
3. Opcional: corre [`supabase/seed.sql`](supabase/seed.sql) para cargar productos de ejemplo.
4. En **Project Settings → API** copia la URL y las claves a las variables de entorno.

Si ya tenías una versión anterior de la base, corre en orden `migration-002.sql`, `migration-003.sql` y `migration-004.sql`.

## Variables de entorno

| Variable | Requerida | Uso |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Sí (producción) | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sí (producción) | Lecturas públicas |
| `SUPABASE_SERVICE_ROLE_KEY` | Sí (producción) | Escrituras del panel y subida de fotos (solo servidor) |
| `ADMIN_PASSWORD` | Sí | Contraseña de `/admin` |
| `NEXT_PUBLIC_SITE_URL` | Recomendado | URL pública, para las imágenes de Open Graph |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | WhatsApp por defecto (`50372266902`); editable en el panel |
| `NEXT_PUBLIC_STORE_NAME` | No | Nombre de la tienda (`Medmil Store`) |

## Fórmula del cotizador

`precio final = (precio × cantidad) + (precio × cantidad × comisión%) + (tarifa fija × cantidad)`

La comisión y la tarifa fija se configuran por tipo de artículo en **/admin → Ajustes**.

## Despliegue

Vercel: importa el repositorio, agrega las variables de entorno en **Settings → Environment Variables** y despliega.

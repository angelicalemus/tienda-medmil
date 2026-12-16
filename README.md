# Tienda de entrega inmediata + encargos SHEIN / Temu

Aplicación web **mobile-first** para una tienda que vende productos de entrega inmediata y gestiona encargos de SHEIN y Temu. Está pensada para abrirse desde enlaces de TikTok e Instagram: la clienta compra o cotiza en segundos y el pedido llega por WhatsApp.

**Stack:** Next.js 15 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS v4 · [@caeher/meridian-ui](https://www.npmjs.com/package/@caeher/meridian-ui) · Lucide · Supabase (Postgres + Storage).

<p>
  <img src="docs/screenshots/tienda.png" width="200" alt="Catálogo" />
  <img src="docs/screenshots/carrito.png" width="200" alt="Carrito" />
  <img src="docs/screenshots/cotizador.png" width="200" alt="Cotizador" />
</p>
<p>
  <img src="docs/screenshots/login.png" width="200" alt="Login del panel" />
  <img src="docs/screenshots/admin-pedidos.png" width="200" alt="Panel: pedidos" />
  <img src="docs/screenshots/admin-catalogo.png" width="200" alt="Panel: catálogo" />
</p>

## Funcionalidades

- **Catálogo de entrega inmediata:** búsqueda, filtro por categoría, stock y estado agotado.
- **Carrito y checkout por WhatsApp:** mensaje prellenado con productos, tallas, total, nombre y punto de entrega.
- **Cotizador SHEIN / Temu:** precio final calculado con una fórmula editable desde el panel.
- **Panel de administración** protegido por contraseña (cookie httpOnly firmada con HMAC):
  - Catálogo con subida de fotos a Supabase Storage, stock y agotados.
  - Encargos con anticipo, saldo automático, ciclos y estados por color.
  - Tarifas del cotizador por tipo de artículo.
- **Modo demo:** sin claves de Supabase funciona con datos de prueba en memoria.
- **Efectos de Meridian UI:** `WaveBackground`, `NoiseOverlay`, `BorderBeam` y confeti, respetando `prefers-reduced-motion`.

## Arquitectura

- Las lecturas y escrituras ocurren en el servidor (Server Components y Server Actions). La `service_role` key nunca llega al navegador.
- `src/lib/data.ts` decide entre Supabase y los datos de prueba según las variables de entorno.
- El middleware protege `/admin/*`.
- RLS en Supabase: el público solo puede leer productos y tarifas; los pedidos son privados.

## Rutas

| Ruta | Descripción |
|---|---|
| `/` | Catálogo de entrega inmediata, filtros, búsqueda, carrito y checkout por WhatsApp |
| `/cotizar` | Cotizador de encargos SHEIN / Temu |
| `/admin` | Panel protegido por contraseña: Pedidos, Catálogo, Tarifas |

## Correr en local

```bash
npm install
cp .env.example .env.local   # completa los valores
npm run dev
```

Sin variables de Supabase la app funciona en **modo demo** con datos de prueba en memoria
(los cambios se pierden al reiniciar). Al agregar las claves de Supabase, todo pasa a la base real.

## Configurar Supabase

1. Crea un proyecto en https://supabase.com.
2. Ve a **SQL Editor → New query**, pega el contenido de [`supabase/schema.sql`](supabase/schema.sql) y presiona **Run**. Incluye los `grant` que los proyectos nuevos de Supabase necesitan para la API (también están solos en [`supabase/grants.sql`](supabase/grants.sql)).
   Esto crea las tablas `products`, `orders`, `quote_rates`, las políticas RLS y el bucket público `product-images`.
3. En **Project Settings → API** copia:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` (secreta) → `SUPABASE_SERVICE_ROLE_KEY`

## Variables de entorno

| Variable | Requerida | Uso |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Sí (producción) | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sí (producción) | Lecturas públicas |
| `SUPABASE_SERVICE_ROLE_KEY` | Sí (producción) | Escrituras del panel admin y subida de fotos (solo servidor) |
| `ADMIN_PASSWORD` | Sí | Contraseña de `/admin` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | Número de WhatsApp (por defecto `50372266902`) |
| `NEXT_PUBLIC_STORE_NAME` | No | Nombre de la tienda (por defecto "Mi Tienda") |

## Fórmula del cotizador

`precio final = (precio × cantidad) + (precio × cantidad × comisión%) + (tarifa fija × cantidad)`

La comisión y la tarifa fija se configuran por tipo de artículo en **/admin → Tarifas**.

## Despliegue

Recomendado: Vercel. Importa el repo y agrega las variables de entorno anteriores en
**Settings → Environment Variables**.

# Tienda de entrega inmediata + encargos SHEIN / Temu

Next.js 15 (App Router) · React 19 · Tailwind CSS v4 · [@caeher/meridian-ui](https://www.npmjs.com/package/@caeher/meridian-ui) · Lucide · Supabase. Mobile-first.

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

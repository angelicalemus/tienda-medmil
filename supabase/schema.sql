-- =========================================================
-- Esquema para la tienda (pegar completo en Supabase → SQL Editor → Run)
-- =========================================================

create extension if not exists "pgcrypto";

-- ---------- Productos de entrega inmediata ----------
create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  size        text not null default 'Única',
  price       numeric(10,2) not null check (price >= 0),
  stock       integer not null default 0 check (stock >= 0),
  category    text not null check (category in ('Ropa','Accesorios','Hogar','Belleza')),
  image_url   text,
  is_sold_out boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ---------- Encargos / pedidos de clientas ----------
create table if not exists public.orders (
  id            uuid primary key default gen_random_uuid(),
  customer_name text not null,
  platform      text not null check (platform in ('SHEIN','Temu')),
  description   text not null default '',
  cycle         text,
  total         numeric(10,2) not null default 0 check (total >= 0),
  deposit       numeric(10,2) not null default 0 check (deposit >= 0),
  balance       numeric(10,2) generated always as (total - deposit) stored,
  status        text not null default 'pendiente'
                check (status in ('pendiente','pedido','en_camino','listo','entregado')),
  created_at    timestamptz not null default now()
);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_cycle_idx  on public.orders (cycle);

-- ---------- Tarifas del cotizador ----------
create table if not exists public.quote_rates (
  id                 uuid primary key default gen_random_uuid(),
  label              text not null,
  commission_percent numeric(6,2) not null default 30 check (commission_percent >= 0),
  fixed_fee          numeric(10,2) not null default 0 check (fixed_fee >= 0),
  sort_order         integer not null default 0
);

insert into public.quote_rates (label, commission_percent, fixed_fee, sort_order)
select * from (values
  ('Ropa ligera', 30, 2, 1),
  ('Zapatos / Bolsos', 30, 5, 2),
  ('Hogar pesado', 35, 8, 3),
  ('Belleza / Accesorios pequeños', 25, 1.5, 4)
) as v(label, commission_percent, fixed_fee, sort_order)
where not exists (select 1 from public.quote_rates);

-- ---------- Seguridad (RLS) ----------
-- El público solo puede LEER productos y tarifas. Los pedidos son privados.
-- Todas las escrituras se hacen desde el servidor con la service role key.
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.quote_rates enable row level security;

drop policy if exists "Public read products" on public.products;
create policy "Public read products" on public.products for select using (true);

drop policy if exists "Public read quote_rates" on public.quote_rates;
create policy "Public read quote_rates" on public.quote_rates for select using (true);

-- ---------- Almacenamiento de imágenes ----------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images" on storage.objects
  for select using (bucket_id = 'product-images');

-- Permisos de la API (proyectos nuevos de Supabase no los conceden por defecto).
grant usage on schema public to anon, authenticated, service_role;

-- Servidor (service_role): acceso completo para el panel de administración.
grant all on public.products, public.orders, public.quote_rates to service_role;

-- Público (anon): solo lectura del catálogo y las tarifas. RLS sigue aplicando.
grant select on public.products, public.quote_rates to anon, authenticated;

-- ---------- Migración 002 (descripción, Tecnología, seguimiento y ajustes) ----------
-- Productos
alter table public.products add column if not exists description text;
alter table public.products drop constraint if exists products_category_check;
alter table public.products add constraint products_category_check
  check (category in ('Ropa','Accesorios','Hogar','Belleza','Tecnología'));

-- Pedidos: código para que la clienta consulte su estado
alter table public.orders add column if not exists tracking_code text;
update public.orders
  set tracking_code = upper(substr(md5(random()::text || id::text), 1, 6))
  where tracking_code is null;
create unique index if not exists orders_tracking_code_idx on public.orders (tracking_code);

-- Configuración de la tienda (una sola fila)
create table if not exists public.store_settings (
  id               integer primary key default 1 check (id = 1),
  whatsapp_number  text not null default '50372266902',
  announcement     text,
  next_order_date  date,
  updated_at       timestamptz not null default now()
);
insert into public.store_settings (id) values (1) on conflict (id) do nothing;

alter table public.store_settings enable row level security;
drop policy if exists "Public read store_settings" on public.store_settings;
create policy "Public read store_settings" on public.store_settings for select using (true);

grant all on public.store_settings to service_role;
grant select on public.store_settings to anon, authenticated;

-- ===================== Migración 003 =====================

-- Pedidos: teléfono, modalidad de entrega y costo extra de envío
alter table public.orders add column if not exists phone text;
alter table public.orders add column if not exists delivery_method text;
alter table public.orders add column if not exists delivery_note text;
alter table public.orders add column if not exists shipping_fee numeric(10,2) not null default 0;
alter table public.orders drop constraint if exists orders_delivery_method_check;
alter table public.orders add constraint orders_delivery_method_check
  check (delivery_method is null or delivery_method in ('metapan','santa_ana','envio'));
alter table public.orders drop constraint if exists orders_shipping_fee_check;
alter table public.orders add constraint orders_shipping_fee_check check (shipping_fee >= 0);
create index if not exists orders_phone_idx on public.orders (phone);

-- El saldo ahora incluye el envío: total + envío − anticipo
alter table public.orders drop column if exists balance;
alter table public.orders add column balance numeric(10,2)
  generated always as (total + shipping_fee - deposit) stored;

-- Códigos de pedido consecutivos: MED-001, MED-002, …
create sequence if not exists public.orders_code_seq;
create or replace function public.next_order_code() returns text
language sql volatile as $$
  select 'MED-' || lpad(n::text, greatest(3, length(n::text)), '0')
  from (select nextval('public.orders_code_seq') as n) s
$$;
alter table public.orders alter column tracking_code set default public.next_order_code();
update public.orders set tracking_code = public.next_order_code()
  where tracking_code is null or tracking_code not like 'MED-%';
grant usage, select on sequence public.orders_code_seq to service_role;
grant execute on function public.next_order_code() to service_role;

-- Ajustes: fecha y hora límite del próximo pedido (cuenta regresiva)
alter table public.store_settings add column if not exists order_deadline timestamptz;
update public.store_settings
  set order_deadline = (next_order_date::timestamp + time '18:00') at time zone 'America/El_Salvador'
  where order_deadline is null and next_order_date is not null;

-- Medmil Store · Migración 004
-- Datos de guía para envíos nacionales (destinatario, teléfono, departamento, municipio, dirección, indicaciones).
-- Ejecutar una vez en Supabase → SQL Editor → New query → Run.

alter table public.orders add column if not exists shipping_details jsonb;

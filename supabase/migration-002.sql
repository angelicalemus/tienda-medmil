-- Medmil Store · Migración 002
-- Agrega: descripción y categoría Tecnología en productos, código de seguimiento en pedidos
-- y la tabla de configuración de la tienda (WhatsApp y anuncio del próximo pedido).
-- Ejecuta en Supabase → SQL Editor → New query → Run. Es seguro correrlo varias veces.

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

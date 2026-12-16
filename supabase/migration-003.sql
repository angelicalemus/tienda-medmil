-- Medmil Store · Migración 003
-- Entregas/envíos, teléfono, costo de envío, códigos MED-001 y fecha límite del ciclo.
-- Ejecutar una vez en Supabase → SQL Editor → New query → Run.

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

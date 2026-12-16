-- Permisos de la API (proyectos nuevos de Supabase no los conceden por defecto).
-- Ejecuta este archivo en SQL Editor → Run. Es seguro correrlo varias veces.
grant usage on schema public to anon, authenticated, service_role;

-- Servidor (service_role): acceso completo para el panel de administración.
grant all on public.products, public.orders, public.quote_rates to service_role;

-- Público (anon): solo lectura del catálogo y las tarifas. RLS sigue aplicando.
grant select on public.products, public.quote_rates to anon, authenticated;

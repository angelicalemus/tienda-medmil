-- Medmil Store · Migración 004
-- Datos de guía para envíos nacionales (destinatario, teléfono, departamento, municipio, dirección, indicaciones).
-- Ejecutar una vez en Supabase → SQL Editor → New query → Run.

alter table public.orders add column if not exists shipping_details jsonb;

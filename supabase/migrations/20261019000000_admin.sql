-- Panel de administración: administradores, promociones con fechas,
-- datos de envío de los pedidos y bucket de imágenes de productos.

-- Correos autorizados para entrar a /admin (deben existir también en Supabase Auth).
-- Sin políticas RLS: solo el servidor (service role) puede leerla.
create table if not exists public.admin_users (
    email       text primary key check (email = lower(email)),
    created_at  timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Promoción: el precio de oferta aplica solo dentro de estas fechas (vacías = sin límite).
alter table public.products
    add column if not exists sale_starts_at timestamptz,
    add column if not exists sale_ends_at   timestamptz;

alter table public.products
    drop constraint if exists products_sale_dates_check;
alter table public.products
    add constraint products_sale_dates_check
    check (sale_starts_at is null or sale_ends_at is null or sale_starts_at < sale_ends_at);

-- Envío del pedido (status pasa a 'SHIPPED').
alter table public.orders
    add column if not exists carrier                 text,
    add column if not exists tracking_number         text,
    add column if not exists tracking_url            text,
    add column if not exists shipped_at              timestamptz,
    add column if not exists shipping_email_sent_at  timestamptz;

create index if not exists orders_status_created_idx on public.orders (status, created_at desc);

-- Imágenes de productos: lectura pública; las subidas usan URLs firmadas que
-- genera el servidor, así que no hacen falta políticas para anon.
-- (En la base local de Docker no existe el esquema storage y se omite.)
do $$
begin
    if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
        insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
        values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
        on conflict (id) do nothing;
    end if;
end;
$$;

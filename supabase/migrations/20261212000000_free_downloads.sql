-- Libros digitales (PDF) de descarga gratuita.
-- El visitante deja nombre y correo y recibe por email un enlace personal de descarga.

-- Ruta del PDF dentro del bucket privado `digital-files`. Si tiene PDF, el producto es gratis.
alter table public.products
    add column if not exists download_file text;

alter table public.products
    drop constraint if exists products_download_free_check;
alter table public.products
    add constraint products_download_free_check
    check (download_file is null or (price = 0 and sale_price is null));

-- Cada solicitud de descarga (también sirve como lista de contactos).
create table if not exists public.download_requests (
    id                  uuid primary key default gen_random_uuid(),
    product_id          uuid references public.products (id) on delete set null,
    product_title       text not null,          -- copia, por si el producto se borra
    name                text not null,
    email               text not null check (email = lower(email)),
    newsletter          boolean not null default false,   -- aceptó recibir novedades
    consent_at          timestamptz not null,             -- aceptó el tratamiento de datos
    token               text not null unique,             -- enlace personal /descargas/<token>
    downloads           integer not null default 0,
    last_downloaded_at  timestamptz,
    created_at          timestamptz not null default now()
);

create index if not exists download_requests_created_idx on public.download_requests (created_at desc);
create index if not exists download_requests_email_idx on public.download_requests (email, created_at desc);

-- Solo el servidor (service role) lee y escribe; sin políticas para anon.
alter table public.download_requests enable row level security;

-- Bucket privado: los PDF solo se entregan con URLs firmadas de corta duración.
-- (En la base local de Docker el bucket lo crea el servicio storage-setup.)
do $$
begin
    if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
        insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
        values ('digital-files', 'digital-files', false, 52428800, array['application/pdf'])
        on conflict (id) do nothing;
    end if;
end;
$$;

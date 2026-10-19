-- Catálogo de libros y otros productos de la tienda.
-- Ejecutar en el SQL Editor de Supabase (o con `supabase db push`).

create table if not exists public.products (
    id            uuid primary key default gen_random_uuid(),
    slug          text not null unique,
    category      text not null default 'libro' check (category in ('libro', 'producto')),
    title         text not null,
    author        text,
    description   text not null default '',
    price         integer not null check (price >= 0),
    sale_price    integer check (sale_price is null or (sale_price >= 0 and sale_price < price)),
    price_label   text,                         -- p. ej. "Precio de lanzamiento:"
    cover_image   text not null,                -- ruta en /public o URL pública (Supabase Storage)
    gallery       jsonb not null default '[]',  -- [{ "src": "...", "title": "..." }]
    active        boolean not null default true,
    featured      boolean not null default false,
    sort_order    integer not null default 0,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);

create index if not exists products_active_sort_idx on public.products (active, sort_order);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
    before update on public.products
    for each row execute function public.set_updated_at();

-- Lectura pública solo de productos activos; la escritura queda reservada
-- al panel de Supabase / service role.
alter table public.products enable row level security;

drop policy if exists "Productos activos visibles" on public.products;
create policy "Productos activos visibles"
    on public.products for select
    using (active);

-- Libro actual del sitio.
insert into public.products
    (slug, category, title, author, description, price, sale_price, price_label, cover_image, gallery, featured, sort_order)
values (
    'el-cielo-de-los-peces',
    'libro',
    'El cielo de los peces',
    'Violeta Olarte Rebellón',
    'Once relatos cotidianos y oníricos, en los que humanos y animales comparten la fragilidad, el descubrimiento de la muerte, la ingenuidad y la emoción de estar vivos y explorar el planeta.',
    100000,
    80000,
    'Precio de lanzamiento:',
    '/portadas/el-cielo-de-los-peces.jpg',
    '[
        { "src": "/portadas/el-cielo-de-los-peces.jpg",   "title": "Portada" },
        { "src": "/portadas/el-cielo-de-los-peces-1.jpg", "title": "Índice" },
        { "src": "/portadas/el-cielo-de-los-peces-2.jpg", "title": "Contraportada" },
        { "src": "/portadas/el-cielo-de-los-peces-3.jpg", "title": "Páginas internas" }
    ]'::jsonb,
    true,
    0
)
on conflict (slug) do nothing;

-- Costos de envío editables desde /admin/envios.
-- Una sola fila (id siempre true). Los valores iniciales son los que estaban fijos en el código.
create table if not exists public.shipping_settings (
    id             boolean primary key default true check (id),
    cali_cost      integer not null default 8000  check (cali_cost >= 0),
    national_cost  integer not null default 16000 check (national_cost >= 0),
    free_from      integer check (free_from > 0)   -- subtotal mínimo para envío gratis; null = sin promoción
);

insert into public.shipping_settings (id) values (true) on conflict (id) do nothing;

-- Solo el servidor (service role) lee y escribe; sin políticas para anon.
alter table public.shipping_settings enable row level security;

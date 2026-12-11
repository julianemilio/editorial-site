-- Los pedidos solo se leen y escriben desde el servidor (service role, que ignora RLS).
-- Sin políticas: la llave pública (anon) no puede leer ni modificar pedidos.
alter table public.orders enable row level security;

-- Estado heredado: SENT significaba lo mismo que SHIPPED (pedido enviado).
update public.orders set status = 'SHIPPED' where status = 'SENT';

-- Usuarios y esquemas que necesitan los servicios de Auth (GoTrue) y Storage de Supabase.
-- Cada servicio crea sus propias tablas al arrancar.
create role supabase_auth_admin login password 'postgres' noinherit createrole;
create schema auth authorization supabase_auth_admin;
grant create on database postgres to supabase_auth_admin;
alter role supabase_auth_admin set search_path = auth;

create role supabase_storage_admin login password 'postgres' noinherit createrole;
create schema storage authorization supabase_storage_admin;
grant create on database postgres to supabase_storage_admin;
grant anon, authenticated, service_role to supabase_storage_admin;
alter role supabase_storage_admin set search_path = storage;

grant usage on schema auth, storage to anon, authenticated, service_role;

-- Como en Supabase: los roles de la API tienen permisos sobre las tablas de Storage
-- (las crea el servicio al arrancar) y RLS decide qué pueden hacer.
alter default privileges for role supabase_storage_admin in schema storage
    grant all on tables to anon, authenticated, service_role;
alter default privileges for role supabase_storage_admin in schema storage
    grant all on sequences to anon, authenticated, service_role;
alter default privileges for role supabase_storage_admin in schema storage
    grant all on functions to anon, authenticated, service_role;

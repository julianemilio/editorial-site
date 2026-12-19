## Catálogo de libros y productos

Los libros y demás productos se guardan en la tabla `products` de Supabase y se administran desde el panel `/admin`. Los cambios aparecen en el sitio en máximo 1 minuto.

Los precios de cada pedido se calculan en el servidor a partir de esta tabla (incluida la promoción vigente), no del carrito del navegador.

## Panel de administración (`/admin`)

- **Pedidos:** pestañas *Por enviar* (pago aprobado), *Enviados*, *Pago pendiente*, *Rechazados* y *Todos*. En el detalle se ven productos, datos del cliente, dirección y notas. Al registrar la transportadora y el número de guía el pedido pasa a `SHIPPED` y, si se marca la casilla, se envía al cliente un correo con la guía (se puede reenviar).
- **Productos:** crear, editar, ocultar/publicar y borrar. Precio de oferta con fechas opcionales de inicio y fin (hora de Colombia). Imágenes en Supabase Storage (bucket `product-images`, JPG/PNG/WebP hasta 5 MB); la primera es la portada.
- **Envíos:** costo a Cali y al resto del país, y valor mínimo (subtotal de productos) para envío gratis. Si hay mínimo o alguna tarifa está en 0, la tienda muestra una barra superior que anuncia el envío gratis. Los valores se guardan en la tabla `shipping_settings`.

### Dar acceso a una persona

1. En Supabase → **Authentication → Users → Add user**, crea el usuario con correo y contraseña (marca *Auto Confirm User*).
2. Autoriza ese correo en el panel (SQL Editor):
   ```sql
   insert into public.admin_users (email) values ('correo@ejemplo.com');
   ```

Para quitar el acceso, borra la fila de `admin_users`. Recomendado: desactivar el registro público en **Authentication → Sign In / Providers → Allow new users to sign up**.

## Base de datos local

`docker-compose.yml` levanta un Supabase local en `http://localhost:15433` con las mismas rutas que el real, así que `supabase-js` funciona sin cambios:

| Servicio | Para qué |
|---|---|
| Postgres (`localhost:15432`, usuario y clave `postgres`) | Base de datos |
| PostgREST (`/rest/v1`) | API de tablas |
| Auth (`/auth/v1`) | Login del panel |
| Storage (`/storage/v1`) | Imágenes de productos |
| Mailpit (bandeja en http://localhost:8025) | Atrapa los correos que envía el sitio |

```bash
docker compose up -d
```

Al crear la base se aplican `docker/db/*.sql` (roles y esquemas de Supabase, tabla `orders`) y luego `supabase/migrations`; `storage-setup` crea el bucket de imágenes.

Para que `npm run dev` la use, crea `.env.development.local` con `NEXT_PUBLIC_SUPABASE_URL=http://localhost:15433`, las llaves locales (JWT con `role` `anon` / `service_role` firmados con el `PGRST_JWT_SECRET` del compose) y el SMTP de Mailpit (`SMTP_HOST=127.0.0.1`, `SMTP_PORT=1025`, `SMTP_USER`/`SMTP_PASSWORD` con cualquier valor). `npm run build` sigue usando `.env.local`.

Crear un administrador local:

```bash
curl -X POST http://localhost:15433/auth/v1/admin/users -H "apikey: <service_role>" -H "Authorization: Bearer <service_role>" -H "Content-Type: application/json" -d '{"email":"admin@coneja.test","password":"<clave>","email_confirm":true}'
docker compose exec db psql -U postgres -c "insert into admin_users (email) values ('admin@coneja.test')"
```

- Consola SQL: `docker compose exec db psql -U postgres`.
- Empezar de cero (borra los datos locales y vuelve a aplicar las migraciones): `docker compose down -v && docker compose up -d`.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

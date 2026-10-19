## Catálogo de libros y productos

Los libros y demás productos se guardan en la tabla `products` de Supabase.

1. Ejecuta [`supabase/migrations/20261012000000_products.sql`](supabase/migrations/20261012000000_products.sql) en el SQL Editor de Supabase (crea la tabla y carga *El cielo de los peces*).
2. Para agregar o editar productos usa el Table Editor de Supabase:
   - `category`: `libro` o `producto` (en `/libros` se muestran en secciones separadas).
   - `slug`: URL del detalle (`/productos/<slug>`).
   - `price` / `sale_price`: en pesos, sin decimales. `sale_price` es opcional.
   - `cover_image` y `gallery`: rutas en `/public` (`/portadas/...`) o URLs públicas de Supabase Storage.
   - `active = false` oculta el producto y ya no se puede comprar; `featured = true` lo muestra en el inicio.
3. Los cambios aparecen en el sitio en máximo 1 minuto.

Los precios de cada pedido se calculan en el servidor a partir de esta tabla, no del carrito del navegador.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Base de datos local

`docker-compose.yml` levanta Postgres + PostgREST (detrás de nginx en `http://localhost:15433/rest/v1`, la misma ruta que usa Supabase), así que `supabase-js` funciona sin cambios.

```bash
docker compose up -d
```

Al crear la base se aplican `docker/db/*.sql` (roles de Supabase y tabla `orders`) y luego `supabase/migrations`. Para que `npm run dev` la use, crea `.env.development.local` con `NEXT_PUBLIC_SUPABASE_URL=http://localhost:15433` y las llaves locales (JWT con `role` `anon` / `service_role` firmados con el `PGRST_JWT_SECRET` del compose). `npm run build` sigue usando `.env.local`.

- Consola SQL: `docker compose exec db psql -U postgres` (o cualquier cliente en `localhost:15432`, usuario y clave `postgres`).
- Empezar de cero (borra los datos locales y vuelve a aplicar las migraciones): `docker compose down -v && docker compose up -d`.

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

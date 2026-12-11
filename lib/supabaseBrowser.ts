// lib/supabaseBrowser.ts
// Cliente con la llave pública para el navegador. Solo se usa para subir imágenes
// con URLs firmadas que genera el servidor; no tiene acceso a datos privados.
import { createClient } from "@supabase/supabase-js";

export const supabaseBrowser = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

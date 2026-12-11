import type { NextConfig } from "next";

// Permite servir con next/image las imágenes subidas a Supabase Storage.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : undefined;

// Supabase local en Docker (http://localhost:15433), solo en desarrollo.
const isLocalSupabase = supabaseUrl?.hostname === "localhost" || supabaseUrl?.hostname === "127.0.0.1";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseUrl
      ? [
          {
            protocol: supabaseUrl.protocol === "http:" ? "http" : "https",
            hostname: supabaseUrl.hostname,
            port: supabaseUrl.port,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
    dangerouslyAllowLocalIP: isLocalSupabase && process.env.NODE_ENV === "development",
  },
};

export default nextConfig;

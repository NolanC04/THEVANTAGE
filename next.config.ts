import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Lets client code tell production from previews (see components/Gap.tsx).
  env: { NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV ?? "development" },
  images: { formats: ["image/avif", "image/webp"] },
};

export default nextConfig;

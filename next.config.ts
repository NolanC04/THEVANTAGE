import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  // The workbook PDFs are read from disk by a signed-in-only route, so they ship with it.
  outputFileTracingIncludes: { "/api/workbooks/[slug]/pdf": ["./content/workbooks/**/*"] },
};

export default nextConfig;

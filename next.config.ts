import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_PRECIO: process.env.PAGOS_PRECIO || "", NEXT_PUBLIC_WHATSAPP: process.env.PAGOS_WHATSAPP || "" },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};

export default nextConfig;

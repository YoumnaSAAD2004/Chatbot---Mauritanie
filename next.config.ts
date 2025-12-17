import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configuration Turbopack vide → cela résout l’erreur Vercel
  turbopack: {},
};

export default nextConfig;

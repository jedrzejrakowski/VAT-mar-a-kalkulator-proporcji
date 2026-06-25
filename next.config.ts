import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "prisma"],
  experimental: {
    serverActions: {
      // Pozwala na wywoływanie Server Actions spod przekierowanego portu
      // (np. GitHub Codespaces *.app.github.dev) — bez tego Next.js odrzuca
      // żądanie, bo origin (localhost:3000) nie zgadza się z x-forwarded-host
      // dodawanym przez proxy Codespaces. Nieszkodliwe dla produkcji na Vercel.
      allowedOrigins: ["*.app.github.dev", "localhost:3000"],
    },
  },
};

export default nextConfig;

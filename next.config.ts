import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // En développement, Next bloque par sécurité le chargement de ses ressources
  // (JS, HMR) depuis une autre origine que localhost. Pour tester depuis un
  // téléphone via l'IP locale du PC, on autorise cette origine ici.
  // (Sans effet en production ; ajuste l'IP si ton réseau change.)
  allowedDevOrigins: ["192.168.1.8"],
};

export default nextConfig;

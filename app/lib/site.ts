// Constantes globales du site (URL, nom, mots-clés SEO).

// URL de base du site. Sur Vercel, VERCEL_PROJECT_PRODUCTION_URL est fourni
// automatiquement (et suivra le nom de domaine perso quand tu l'ajouteras).
// En local, on retombe sur localhost.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_NAME = "Zoubeir Souissi";
export const AUTHOR = "Zoubeir Souissi";

// Mots-clés SEO — orientés métier + local (Tunisie), FR et EN.
// (Les moteurs s'appuient surtout sur le contenu réel, mais ça aide à cadrer.)
export const KEYWORDS = [
  "Zoubeir Souissi",
  "photojournaliste",
  "photographe",
  "photographe Tunisie",
  "photographe Tunis",
  "photojournaliste tunisien",
  "photographe reportage",
  "photographe presse Tunisie",
  "reportage photo",
  "photographe actualité",
  "portrait",
  "Reuters",
  "photojournalist",
  "Tunisia photographer",
  "Tunisian photojournalist",
  "news photographer",
  "reportage photography",
];

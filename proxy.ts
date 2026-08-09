// Next 16 : le middleware est renommé « proxy ». Ce fichier redirige toute URL
// sans préfixe de langue (/galerie…) vers la langue détectée (/fr/galerie…),
// pour que la racine « / » atterrisse toujours sur une locale valide.
import { NextResponse, type NextRequest } from "next/server";
import { locales, defaultLocale } from "./app/lib/i18n";

// Choisit la langue d'après l'en-tête Accept-Language du navigateur, sinon le défaut.
function detectLocale(request: NextRequest): string {
  const header = request.headers.get("accept-language") ?? "";
  const preferred = header
    .split(",")
    .map((part) => part.split(";")[0].trim().slice(0, 2).toLowerCase());
  return (
    preferred.find((l) => (locales as readonly string[]).includes(l)) ??
    defaultLocale
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Déjà préfixé par une locale ? on laisse passer.
  const hasLocale = locales.some(
    (l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`),
  );
  if (hasLocale) return;

  const locale = detectLocale(request);
  request.nextUrl.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Exclut : les internes (_next), les routes techniques sans extension
  // (favicon /icon, /opengraph-image, /apple-icon, /manifest), et tout fichier
  // avec extension (/photos/x.jpg, /sitemap.xml, /robots.txt…).
  // Sans ça, le proxy redirigerait /icon vers /fr/icon (favicon cassé).
  matcher: [
    "/((?!_next|icon|apple-icon|opengraph-image|twitter-image|manifest|.*\\..*).*)",
  ],
};

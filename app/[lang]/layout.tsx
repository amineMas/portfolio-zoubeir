import type { Metadata } from "next";
import { Archivo, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import Nav from "../components/Nav";
import { isLocale, locales, ui, t, type Locale } from "../lib/i18n";
import { getHeroPhoto } from "../lib/reportages";
import { SITE_URL, SITE_NAME, AUTHOR, KEYWORDS } from "../lib/site";

// Pairing éditorial : Archivo (grands titres) + Space Grotesk (corps).
// next/font auto-héberge les polices au build (rapide, pas de flash).
const archivo = Archivo({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

// Génère les routes statiques /fr et /en au build.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

// Métadonnées globales, localisées : titre (avec gabarit pour les sous-pages),
// description SEO, mots-clés, aperçus de partage (Open Graph + Twitter).
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "fr";
  const description = t(ui.meta.description, locale);
  const hero = await getHeroPhoto();
  const ogImages = hero
    ? [{ url: hero.src, width: hero.width, height: hero.height, alt: SITE_NAME }]
    : [];

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${SITE_NAME} — ${locale === "fr" ? "Photojournaliste" : "Photojournalist"}`,
      template: `%s — ${SITE_NAME}`,
    },
    description,
    keywords: KEYWORDS,
    authors: [{ name: AUTHOR }],
    creator: AUTHOR,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: locale === "fr" ? "fr_FR" : "en_US",
      title: `${SITE_NAME} — ${locale === "fr" ? "Photojournaliste" : "Photojournalist"}`,
      description,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: `${SITE_NAME} — ${locale === "fr" ? "Photojournaliste" : "Photojournalist"}`,
      description,
      images: ogImages.map((i) => i.url),
    },
  };
}

// Next 16 : `params` est une Promise → layout async + await.
export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound(); // 404 pour toute langue non supportée
  const locale = lang as Locale;

  const hero = await getHeroPhoto();

  // Données structurées (schema.org) : aide Google à comprendre QUI est le site.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_NAME,
    jobTitle: locale === "fr" ? "Photojournaliste" : "Photojournalist",
    url: SITE_URL,
    ...(hero ? { image: `${SITE_URL}${hero.src}` } : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tunis",
      addressCountry: "TN",
    },
    worksFor: { "@type": "Organization", name: "Reuters" },
    knowsAbout: [
      "Photojournalisme",
      "Photographie d'actualité",
      "Portrait",
      "Reportage",
    ],
  };

  return (
    <html lang={locale} className={`${archivo.variable} ${spaceGrotesk.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        {/* Données structurées pour les moteurs de recherche. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Nav lang={locale} />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-zinc-800 px-6 py-8 text-center text-sm text-zinc-500">
          © {new Date().getFullYear()} Zoubeir Souissi — {t(ui.footer.rights, locale)}
        </footer>
      </body>
    </html>
  );
}

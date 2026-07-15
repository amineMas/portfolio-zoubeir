import type { Metadata } from "next";
import { Archivo, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import Nav from "../components/Nav";
import { isLocale, locales, ui, t, type Locale } from "../lib/i18n";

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

export const metadata: Metadata = {
  title: "Zoubeir Souissi — Photojournaliste",
  description:
    "Portfolio de Zoubeir Souissi, photojournaliste tunisien collaborant avec Reuters depuis 2008.",
};

// Génère les routes statiques /fr et /en au build.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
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

  return (
    <html lang={locale} className={`${archivo.variable} ${spaceGrotesk.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <Nav lang={locale} />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-zinc-800 px-6 py-8 text-center text-sm text-zinc-500">
          © {new Date().getFullYear()} Zoubeir Souissi — {t(ui.footer.rights, locale)}
        </footer>
      </body>
    </html>
  );
}

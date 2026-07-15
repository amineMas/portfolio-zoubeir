"use client";
// Composant client : il lit le chemin courant (usePathname) pour surligner la page
// active et construire le lien de bascule de langue. La langue courante est fournie
// par le layout serveur via la prop `lang`.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, ui, t, type Locale } from "../lib/i18n";

export default function Nav({ lang }: { lang: Locale }) {
  const pathname = usePathname();

  // Liens principaux, préfixés par la langue courante.
  const links = [
    { href: `/${lang}`, label: t(ui.nav.home, lang), exact: true },
    { href: `/${lang}/galerie`, label: t(ui.nav.gallery, lang) },
    { href: `/${lang}/a-propos`, label: t(ui.nav.about, lang) },
    { href: `/${lang}/contact`, label: t(ui.nav.contact, lang) },
  ];

  // Chemin sans le préfixe de langue (ex. "/fr/galerie" -> "/galerie"), pour
  // reconstruire la même page dans l'autre langue.
  const rest = pathname.slice(`/${lang}`.length) || "";

  return (
    // sticky + backdrop-blur : lisible par-dessus une photo, reste visible au scroll.
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-black/70 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <Link
          href={`/${lang}`}
          className="font-display text-base font-bold tracking-tight text-white uppercase"
        >
          Zoubeir Souissi
        </Link>

        <div className="flex items-center gap-5 sm:gap-8">
          <ul className="flex items-center gap-5 text-sm tracking-wide sm:gap-7">
            {links.map((link) => {
              const isActive = link.exact
                ? pathname === link.href
                : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative py-1 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-white after:transition-transform after:duration-300 ${
                      isActive
                        ? "text-white after:scale-x-100"
                        : "text-zinc-400 hover:text-white after:scale-x-0 hover:after:scale-x-100"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Sélecteur de langue : mène à la même page dans l'autre locale. */}
          <div className="flex items-center gap-1 text-xs tracking-widest uppercase">
            {locales.map((loc, i) => (
              <span key={loc} className="flex items-center gap-1">
                {i > 0 && <span className="text-zinc-700">/</span>}
                <Link
                  href={`/${loc}${rest}`}
                  aria-current={loc === lang ? "true" : undefined}
                  className={
                    loc === lang
                      ? "text-white"
                      : "text-zinc-500 transition-colors hover:text-white"
                  }
                >
                  {loc}
                </Link>
              </span>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}

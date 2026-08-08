"use client";
// Composant client : il lit le chemin courant (usePathname) pour surligner la page
// active, gérer l'ouverture du menu mobile, et construire le lien de bascule de langue.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { locales, ui, t, type Locale } from "../lib/i18n";

export default function Nav({ lang }: { lang: Locale }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Ferme le menu mobile à chaque changement de page.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const links = [
    { href: `/${lang}`, label: t(ui.nav.home, lang), exact: true },
    { href: `/${lang}/galerie`, label: t(ui.nav.gallery, lang) },
    { href: `/${lang}/a-propos`, label: t(ui.nav.about, lang) },
    { href: `/${lang}/contact`, label: t(ui.nav.contact, lang) },
  ];

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  // Chemin sans le préfixe de langue, pour reconstruire la page dans l'autre langue.
  const rest = pathname.slice(`/${lang}`.length) || "";

  // Sélecteur de langue (réutilisé sur desktop ET mobile).
  const langSwitcher = (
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
  );

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-black/70 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <Link
          href={`/${lang}`}
          className="font-display text-sm font-bold tracking-tight text-white uppercase sm:text-base"
        >
          Zoubeir Souissi
        </Link>

        {/* ─── Desktop (≥ sm) : liens en ligne + langue ─── */}
        <div className="hidden items-center gap-8 sm:flex">
          <ul className="flex items-center gap-7 text-sm tracking-wide">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href, link.exact) ? "page" : undefined}
                  className={`relative py-1 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-white after:transition-transform after:duration-300 ${
                    isActive(link.href, link.exact)
                      ? "text-white after:scale-x-100"
                      : "text-zinc-400 hover:text-white after:scale-x-0 hover:after:scale-x-100"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          {langSwitcher}
        </div>

        {/* ─── Mobile (< sm) : langue + bouton hamburger ─── */}
        <div className="flex items-center gap-4 sm:hidden">
          {langSwitcher}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
            className="-mr-2 flex h-11 w-11 cursor-pointer items-center justify-center text-white"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden
            >
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* ─── Panneau déroulant mobile ─── */}
      {open && (
        <div className="border-t border-zinc-800 bg-black/95 backdrop-blur sm:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col px-6 py-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href, link.exact) ? "page" : undefined}
                  // py-3 : cibles tactiles confortables (≥ 44px).
                  className={`block py-3 text-sm tracking-wide transition-colors ${
                    isActive(link.href, link.exact)
                      ? "text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

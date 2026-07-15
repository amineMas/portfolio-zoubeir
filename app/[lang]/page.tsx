import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getHeroPhoto, getFeaturedPhotos } from "../lib/reportages";
import { isLocale, ui, t, type Locale } from "../lib/i18n";
import Reveal from "../components/Reveal";

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;

  // Contenu chargé depuis content/reportages/*.json (dimensions auto).
  const hero = await getHeroPhoto();
  const featuredPicks = await getFeaturedPhotos(3);
  if (!hero) notFound(); // aucun reportage publié

  return (
    <>
      {/* ─── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative flex h-[calc(100dvh-4rem)] items-end overflow-hidden">
        <Image
          src={hero.src}
          alt={t(hero.alt, locale)}
          fill
          className="object-cover"
          sizes="100vw"
          preload // Next 16 : image LCP chargée en priorité (remplace `priority`)
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />

        <div className="relative z-10 w-full px-6 pb-14 sm:px-10 sm:pb-20">
          <div className="mx-auto max-w-6xl">
            <p className="mb-4 text-xs tracking-[0.35em] text-zinc-300 uppercase sm:text-sm">
              {t(ui.home.kicker, locale)}
            </p>
            <h1 className="text-display text-[clamp(2.75rem,11vw,9rem)] text-white">
              Zoubeir
              <br />
              Souissi
            </h1>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                href={`/${locale}/galerie`}
                className="group inline-flex items-center gap-3 border border-white/80 px-6 py-3 text-sm font-medium tracking-wide text-white uppercase transition-colors hover:bg-white hover:text-black"
              >
                {t(ui.home.viewGallery, locale)}
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
              <p className="max-w-xs text-sm leading-relaxed text-zinc-300">
                {t(ui.home.tagline, locale)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── À LA UNE ─────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <Reveal>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.3em] text-zinc-500 uppercase">
                {t(ui.home.selection, locale)}
              </p>
              <h2 className="text-display mt-3 text-[clamp(2rem,6vw,4rem)] text-white">
                {t(ui.home.featured, locale)}
              </h2>
            </div>
            <Link
              href={`/${locale}/galerie`}
              className="group hidden shrink-0 items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white sm:inline-flex"
            >
              {t(ui.home.allGallery, locale)}
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredPicks.map((photo, i) => (
            <Reveal key={photo.src} delay={i * 90}>
              <Link
                href={`/${locale}/galerie/${photo.reportageSlug}`}
                className="group block"
                aria-label={t(photo.alt, locale)}
              >
                <figure className="relative aspect-[3/2] overflow-hidden bg-[var(--surface)]">
                  <Image
                    src={photo.src}
                    alt={t(photo.alt, locale)}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </figure>
                {photo.caption && (
                  <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                    <span className="text-sm text-zinc-300">
                      {t(photo.caption, locale)}
                    </span>
                    <span className="shrink-0 text-[0.65rem] tracking-widest text-zinc-600 uppercase">
                      {t(photo.category, locale)}
                    </span>
                  </figcaption>
                )}
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 sm:hidden">
          <Link
            href={`/${locale}/galerie`}
            className="inline-flex items-center gap-2 border border-white/80 px-6 py-3 text-sm tracking-wide text-white uppercase"
          >
            {t(ui.home.allGallery, locale)} →
          </Link>
        </div>
      </section>
    </>
  );
}

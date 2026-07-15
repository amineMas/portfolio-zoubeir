import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getReportages } from "../../lib/reportages";
import { isLocale, ui, t, type Locale } from "../../lib/i18n";
import Reveal from "../../components/Reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "fr";
  return { title: `${t(ui.gallery.title, locale)} — Zoubeir Souissi` };
}

export default async function GaleriePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;

  // Contenu chargé depuis content/reportages/*.json.
  const reportages = await getReportages();

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
      <p className="text-xs tracking-[0.3em] text-zinc-500 uppercase">
        {t(ui.gallery.kicker, locale)}
      </p>
      <h1 className="text-display mt-3 text-[clamp(2.5rem,8vw,5.5rem)] text-white">
        {t(ui.gallery.title, locale)}
      </h1>
      <p className="mt-4 max-w-md text-zinc-400">{t(ui.gallery.intro, locale)}</p>

      {/* Chaque reportage = un grand bloc pleine largeur : couverture + titre en
          incrustation, résumé, puis une bande d'aperçu des photos de la série. */}
      <div className="mt-14 space-y-20">
        {reportages.map((r) => {
          // Aperçu : jusqu'à 5 photos de la série (hors couverture pour éviter le doublon).
          const preview = r.photos.filter((p) => p.src !== r.cover).slice(0, 5);
          return (
            <Reveal key={r.slug}>
              <article>
                <Link href={`/${locale}/galerie/${r.slug}`} className="group block">
                  {/* Couverture large. */}
                  <figure className="relative aspect-[16/10] overflow-hidden bg-[var(--surface)] sm:aspect-[2/1]">
                    <Image
                      src={r.cover}
                      alt={t(r.title, locale)}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      sizes="(max-width: 1152px) 100vw, 1152px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                    <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-8">
                      <h2 className="text-display text-3xl text-white sm:text-5xl">
                        {t(r.title, locale)}
                      </h2>
                      <span className="mb-1 shrink-0 text-[0.65rem] tracking-widest text-zinc-300 uppercase">
                        {r.photos.length} {t(ui.gallery.photos, locale)}
                      </span>
                    </figcaption>
                  </figure>
                </Link>

                {/* Résumé. */}
                <p className="mt-5 max-w-2xl leading-relaxed text-zinc-400">
                  {t(r.summary, locale)}
                </p>

                {/* Bande d'aperçu : on revoit les photos directement ici. */}
                <Link
                  href={`/${locale}/galerie/${r.slug}`}
                  className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5"
                  aria-label={t(r.title, locale)}
                >
                  {preview.map((p) => (
                    <figure
                      key={p.src}
                      className="group relative aspect-square overflow-hidden bg-[var(--surface)]"
                    >
                      <Image
                        src={p.src}
                        alt={t(p.alt, locale)}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 33vw, 20vw"
                      />
                    </figure>
                  ))}
                </Link>
              </article>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}

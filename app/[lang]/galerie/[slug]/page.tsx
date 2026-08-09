import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getReportages,
  getReportage,
  type ResolvedPhoto,
} from "../../../lib/reportages";
import { isLocale, ui, t, type Locale } from "../../../lib/i18n";
import ReportageGallery from "../../../components/ReportageGallery";

// Génère au build une page statique par reportage (le segment [lang] est géré
// par le layout parent). Résultat : /fr/galerie/la-carriere, /en/galerie/la-carriere…
export async function generateStaticParams() {
  return (await getReportages()).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = isLocale(lang) ? lang : "fr";
  const r = await getReportage(slug);
  if (!r) return { title: "Zoubeir Souissi" };

  const cover = r.photos.find((p) => p.src === r.cover) ?? r.photos[0];
  const title = t(r.title, locale);
  const description = t(r.summary, locale) || undefined;

  return {
    title, // le gabarit du layout ajoute « — Zoubeir Souissi »
    description,
    openGraph: {
      title,
      description,
      images: cover
        ? [{ url: cover.src, width: cover.width, height: cover.height, alt: title }]
        : undefined,
    },
  };
}

export default async function ReportagePage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;

  const reportage = await getReportage(slug);
  if (!reportage) notFound(); // slug inconnu -> 404

  // On résout ici (côté serveur) les textes dans la langue courante, puis on
  // passe des chaînes simples au composant client (galerie/lightbox).
  const photos: ResolvedPhoto[] = reportage.photos.map((p) => ({
    src: p.src,
    width: p.width,
    height: p.height,
    alt: t(p.alt, locale),
    caption: p.caption ? t(p.caption, locale) : undefined,
    category: t(reportage.category, locale),
  }));

  const labels = {
    close: t(ui.lightbox.close, locale),
    prev: t(ui.lightbox.prev, locale),
    next: t(ui.lightbox.next, locale),
    enlarge: t(ui.lightbox.enlarge, locale),
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
      <Link
        href={`/${locale}/galerie`}
        className="group inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
      >
        <span className="transition-transform duration-300 group-hover:-translate-x-1">
          ←
        </span>
        {t(ui.gallery.back, locale)}
      </Link>

      <p className="mt-8 text-xs tracking-[0.3em] text-zinc-500 uppercase">
        {t(reportage.category, locale)}
        {reportage.location ? ` · ${t(reportage.location, locale)}` : ""}
        {reportage.year ? ` · ${reportage.year}` : ""}
      </p>
      <h1 className="text-display mt-3 text-[clamp(2.5rem,8vw,5.5rem)] text-white">
        {t(reportage.title, locale)}
      </h1>
      {reportage.intro && (
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-300">
          {t(reportage.intro, locale)}
        </p>
      )}

      <ReportageGallery photos={photos} labels={labels} />
    </div>
  );
}

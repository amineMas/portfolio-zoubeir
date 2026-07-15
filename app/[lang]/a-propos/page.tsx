import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, ui, t, type Locale } from "../../lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "fr";
  return { title: `${t(ui.about.title, locale)} — Zoubeir Souissi` };
}

export default async function AProposPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang as Locale;

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
      <p className="text-xs tracking-[0.3em] text-zinc-500 uppercase">
        {t(ui.about.kicker, locale)}
      </p>
      <h1 className="text-display mt-3 text-[clamp(2.5rem,8vw,5.5rem)] text-white">
        {t(ui.about.title, locale)}
      </h1>

      {/* Chapô : la phrase d'accroche, plus grande. */}
      <p className="mt-8 text-xl leading-relaxed text-zinc-200 sm:text-2xl">
        {t(ui.about.lead, locale)}
      </p>

      {/* Le parcours, en deux paragraphes. */}
      <div className="mt-8 max-w-2xl space-y-4 leading-relaxed text-zinc-400">
        <p>{t(ui.about.body1, locale)}</p>
        <p>{t(ui.about.body2, locale)}</p>
      </div>

      {/* Repères : crédibilité en un coup d'œil. */}
      <dl className="mt-12 grid grid-cols-2 gap-8 border-t border-[var(--border)] pt-10 sm:grid-cols-3">
        <div>
          <dt className="text-xs tracking-widest text-zinc-500 uppercase">
            {t(ui.about.since, locale)}
          </dt>
          <dd className="text-display mt-2 text-4xl text-white tabular-nums">
            2008
          </dd>
        </div>
        <div>
          <dt className="text-xs tracking-widest text-zinc-500 uppercase">
            {t(ui.about.experience, locale)}
          </dt>
          <dd className="text-display mt-2 text-4xl text-white">
            {t(ui.about.experienceValue, locale)}
          </dd>
        </div>
        <div>
          <dt className="text-xs tracking-widest text-zinc-500 uppercase">
            {t(ui.about.basedIn, locale)}
          </dt>
          <dd className="text-display mt-2 text-4xl text-white">
            {t(ui.about.tunisia, locale)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

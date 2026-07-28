import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, ui, t, type Locale } from "../../lib/i18n";

// Coordonnées (identiques dans les deux langues, donc pas dans le dictionnaire).
const EMAIL = "zoubeir.souissi@gmail.com";
const PHONE_DISPLAY = "+216 23 856 944";
const PHONE_RAW = "+21623856944"; // format lien tel:
const WHATSAPP = "21623856944"; // format wa.me (sans + ni espaces)

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "fr";
  return { title: `${t(ui.contact.title, locale)} — Zoubeir Souissi` };
}

export default async function ContactPage({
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
        {t(ui.contact.kicker, locale)}
      </p>
      <h1 className="text-display mt-3 text-[clamp(2.5rem,8vw,5.5rem)] text-white">
        {t(ui.contact.title, locale)}
      </h1>

      <p className="mt-8 max-w-md leading-relaxed text-zinc-400">
        {t(ui.contact.lead, locale)}
      </p>

      {/* L'email est l'action principale de la page : une seule CTA, en grand. */}
      <a
        href={`mailto:${EMAIL}`}
        className="text-display mt-6 inline-block text-2xl text-white normal-case underline decoration-white/30 decoration-1 underline-offset-8 transition-colors hover:decoration-white sm:text-3xl"
      >
        {EMAIL}
      </a>

      {/* Coordonnées secondaires, visuellement subordonnées. */}
      <dl className="mt-12 grid grid-cols-1 gap-8 border-t border-[var(--border)] pt-10 sm:grid-cols-2">
        <div>
          <dt className="text-xs tracking-widest text-zinc-500 uppercase">
            {t(ui.contact.phoneLabel, locale)}
          </dt>
          <dd className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            {/* tel: ouvre le composeur du téléphone ; wa.me ouvre WhatsApp. */}
            <a
              href={`tel:${PHONE_RAW}`}
              className="text-lg text-white tabular-nums transition-colors hover:text-zinc-300"
            >
              {PHONE_DISPLAY}
            </a>
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs tracking-widest text-zinc-500 uppercase transition-colors hover:text-white"
            >
              WhatsApp ↗
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-xs tracking-widest text-zinc-500 uppercase">
            {t(ui.contact.locationLabel, locale)}
          </dt>
          <dd className="mt-2 text-lg text-white">
            {t(ui.contact.locationValue, locale)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

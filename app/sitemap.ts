// Plan du site (sitemap.xml) généré automatiquement : liste toutes les pages,
// dans les deux langues, avec les alternates hreflang (FR ⇄ EN) pour que Google
// serve la bonne version selon le pays du visiteur.
import type { MetadataRoute } from "next";
import { SITE_URL } from "./lib/site";
import { locales } from "./lib/i18n";
import { getReportages } from "./lib/reportages";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const reportages = await getReportages();

  // Chemins (sans préfixe de langue) : pages fixes + une par reportage.
  const paths = [
    "",
    "/galerie",
    "/a-propos",
    "/contact",
    ...reportages.map((r) => `/galerie/${r.slug}`),
  ];

  const entries: MetadataRoute.Sitemap = [];
  for (const p of paths) {
    const languages: Record<string, string> = { "x-default": `${SITE_URL}/fr${p}` };
    for (const l of locales) languages[l] = `${SITE_URL}/${l}${p}`;

    // Une entrée par langue, chacune déclarant toutes les alternates.
    for (const l of locales) {
      entries.push({
        url: `${SITE_URL}/${l}${p}`,
        alternates: { languages },
      });
    }
  }

  return entries;
}

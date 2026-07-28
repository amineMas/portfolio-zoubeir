// Chargeur de contenu — le contenu ne vit PLUS dans le code.
//
// Chaque reportage = un fichier `content/reportages/<slug>.json` (éditable à la
// main ou par un CMS). Le nom du fichier donne le slug de l'URL.
//
// Deux corvées supprimées :
//  1. les DIMENSIONS des photos sont lues automatiquement du fichier image (sharp) ;
//  2. l'ANGLAIS est facultatif : si `_en` est vide, on retombe sur le français.
//
// ⚠️ Ce module lit le disque : il ne s'utilise que dans des composants SERVEUR.

import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { Localized } from "./i18n";

export type Photo = {
  src: string;
  width: number;
  height: number;
  alt: Localized;
  caption?: Localized;
};

export type Reportage = {
  slug: string;
  title: Localized;
  category: Localized;
  cover: string;
  year?: string;
  location?: Localized;
  featured: boolean;
  order: number;
  summary: Localized;
  intro?: Localized;
  photos: Photo[];
};

// Photo dont les textes sont déjà traduits (chaînes simples) : c'est ce qu'on
// passe aux composants clients (Lightbox, galerie).
export type ResolvedPhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  category?: string;
};

const CONTENT_DIR = path.join(process.cwd(), "content", "reportages");
const PUBLIC_DIR = path.join(process.cwd(), "public");

// Construit une chaîne bilingue. L'anglais est optionnel : repli sur le français.
const loc = (fr?: string, en?: string): Localized => ({
  fr: fr?.trim() ?? "",
  en: en?.trim() || fr?.trim() || "",
});

// Une valeur "vide des deux côtés" -> undefined (le champ ne s'affiche pas).
const optional = (fr?: string, en?: string): Localized | undefined =>
  fr?.trim() || en?.trim() ? loc(fr, en) : undefined;

// Lit les vraies dimensions de l'image sur le disque (zéro saisie manuelle).
async function readDimensions(src: string) {
  try {
    const meta = await sharp(path.join(PUBLIC_DIR, src)).metadata();
    // .rotate() n'est pas appliqué ici : on lit les dimensions telles quelles.
    return { width: meta.width ?? 1600, height: meta.height ?? 1067 };
  } catch {
    // Photo introuvable/illisible : on ne casse pas le site, on met un ratio 3:2.
    console.warn(`[reportages] dimensions illisibles pour ${src}`);
    return { width: 1600, height: 1067 };
  }
}

// Cache mémoire : évite de relire disque + dimensions à chaque page.
let cache: Reportage[] | null = null;

export async function getReportages(): Promise<Reportage[]> {
  if (cache) return cache;

  let files: string[] = [];
  try {
    files = (await fs.readdir(CONTENT_DIR)).filter((f) => f.endsWith(".json"));
  } catch {
    console.warn(`[reportages] dossier introuvable : ${CONTENT_DIR}`);
    return [];
  }

  const list = await Promise.all(
    files.map(async (file) => {
      const raw = JSON.parse(
        await fs.readFile(path.join(CONTENT_DIR, file), "utf8"),
      );
      const photos: Photo[] = await Promise.all(
        (raw.photos ?? []).map(async (p: Record<string, string>) => ({
          src: p.src,
          ...(await readDimensions(p.src)),
          alt: loc(p.alt_fr, p.alt_en),
          caption: optional(p.caption_fr, p.caption_en),
        })),
      );

      const reportage: Reportage = {
        slug: file.replace(/\.json$/, ""), // le nom du fichier = l'URL
        title: loc(raw.title_fr, raw.title_en),
        category: loc(raw.category_fr, raw.category_en),
        cover: raw.cover ?? photos[0]?.src ?? "",
        year: raw.year?.trim() || undefined,
        location: optional(raw.location_fr, raw.location_en),
        featured: Boolean(raw.featured),
        order: Number(raw.order ?? 999),
        summary: loc(raw.summary_fr, raw.summary_en),
        intro: optional(raw.intro_fr, raw.intro_en),
        photos,
      };
      return reportage;
    }),
  );

  list.sort((a, b) => a.order - b.order);
  cache = list;
  return list;
}

export async function getReportage(slug: string) {
  return (await getReportages()).find((r) => r.slug === slug);
}

// Photo d'ouverture du site : la couverture du premier reportage mis en avant.
export async function getHeroPhoto() {
  const list = await getReportages();
  const r = list.find((x) => x.featured) ?? list[0];
  if (!r) return undefined;
  return r.photos.find((p) => p.src === r.cover) ?? r.photos[0];
}

// Section « À la une » : la COUVERTURE de chaque reportage mis en avant
// (une par reportage), avec son titre et son slug pour le lien.
export async function getFeaturedPhotos(limit = 3) {
  const list = (await getReportages()).filter((r) => r.featured).slice(0, limit);
  return list.map((r) => {
    const cover = r.photos.find((p) => p.src === r.cover) ?? r.photos[0];
    return {
      ...cover,
      reportageSlug: r.slug,
      category: r.category,
      title: r.title,
    };
  });
}

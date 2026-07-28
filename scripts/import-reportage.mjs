// Importe un dossier de photos comme nouveau reportage.
//
// Usage :
//   node scripts/import-reportage.mjs "<dossier-source>" ["Titre du reportage"]
// Exemple :
//   node scripts/import-reportage.mjs "/home/mastouri/Bureau/Nouveau dossier" "Révolution 2011"
//
// Ce que ça fait :
//   1. compresse chaque photo (max 2560px, qualité 82) ;
//   2. les range dans public/photos/<slug>/ ;
//   3. génère content/reportages/<slug>.json pré-rempli (titres/légendes à compléter).
//
// Aucune dimension à saisir : le site les lit tout seul au build.

import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const [, , srcDir, titleArg] = process.argv;

if (!srcDir) {
  console.error(
    'Usage : node scripts/import-reportage.mjs "<dossier-source>" ["Titre"]',
  );
  process.exit(1);
}

// "Révolution 2011" -> "revolution-2011" (sert de nom de fichier et d'URL)
const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const title = titleArg || path.basename(srcDir);
const slug = slugify(title);

const root = process.cwd();
const outImgDir = path.join(root, "public", "photos", slug);
const contentDir = path.join(root, "content", "reportages");
const jsonPath = path.join(contentDir, `${slug}.json`);

// Ne pas écraser un reportage existant.
try {
  await fs.access(jsonPath);
  console.error(
    `⛔ Le reportage "${slug}" existe déjà (${jsonPath}). Choisis un autre titre/slug.`,
  );
  process.exit(1);
} catch {
  /* n'existe pas : on continue */
}

// Liste des images, triées naturellement (photo2 avant photo10).
let files;
try {
  files = (await fs.readdir(srcDir))
    .filter((f) => /\.(jpe?g|png)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
} catch {
  console.error(`⛔ Dossier introuvable : ${srcDir}`);
  process.exit(1);
}

if (!files.length) {
  console.error(`⛔ Aucune image (.jpg/.jpeg/.png) dans ${srcDir}`);
  process.exit(1);
}

await fs.mkdir(outImgDir, { recursive: true });

console.log(`\n📷 Import de ${files.length} photos vers public/photos/${slug}/ …\n`);
const photos = [];
for (const f of files) {
  const base = slugify(f.replace(/\.[^.]+$/, ""));
  const outName = `${base || "photo"}.jpg`;
  const buf = await sharp(path.join(srcDir, f))
    .rotate() // applique l'orientation EXIF puis la fige
    .resize({ width: 2560, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  await fs.writeFile(path.join(outImgDir, outName), buf);
  photos.push({
    src: `/photos/${slug}/${outName}`,
    alt_fr: "",
    alt_en: "",
    caption_fr: "",
    caption_en: "",
  });
  console.log(`  ✓ ${f} → ${outName} (${(buf.length / 1024 / 1024).toFixed(2)} Mo)`);
}

// order = placé après les reportages existants.
let order = 1;
try {
  order =
    (await fs.readdir(contentDir)).filter((f) => f.endsWith(".json")).length + 1;
} catch {
  /* dossier content à créer */
}

const data = {
  title_fr: title,
  title_en: "",
  category_fr: "Reportage",
  category_en: "",
  cover: photos[0].src,
  year: "",
  location_fr: "",
  location_en: "",
  featured: false,
  order,
  summary_fr: "",
  summary_en: "",
  intro_fr: "",
  intro_en: "",
  photos,
};

await fs.mkdir(contentDir, { recursive: true });
await fs.writeFile(jsonPath, JSON.stringify(data, null, 2) + "\n", "utf8");

console.log(`\n✅ Reportage "${slug}" créé (${files.length} photos).`);
console.log(`   • Complète les textes : content/reportages/${slug}.json`);
console.log(`   • Passe-le en "featured": true pour l'afficher sur l'accueil.`);
console.log(`   • Il apparaît automatiquement sur : /fr/galerie/${slug}\n`);

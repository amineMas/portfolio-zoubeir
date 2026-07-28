# Guide — comprendre l'implémentation de cette appli web

Ce fichier explique, **à partir de ce projet réel**, les briques de base d'une
application web moderne : les technologies, où se configure quoi, le routage, le
typage, la traduction, le CSS, le proxy. Objectif : que tu puisses **refaire** ce
genre d'appli toi‑même.

> Convention : `chemin/fichier` = un fichier de ce dépôt, tu peux l'ouvrir pour voir.

## Sommaire
1. [La pile technologique (les couches)](#1-la-pile-technologique)
2. [`package.json` : le manifeste du projet](#2-packagejson)
3. [Les fichiers de configuration à la racine](#3-les-fichiers-de-config)
4. [TypeScript en 5 minutes](#4-typescript)
5. [React & JSX : les composants](#5-react--jsx)
6. [Server Components vs Client Components](#6-server-vs-client)
7. [Le routage (Next.js App Router)](#7-le-routage)
8. [Le CSS : Tailwind v4 + `globals.css`](#8-le-css)
9. [Les images (`next/image`)](#9-les-images)
10. [La traduction (i18n)](#10-la-traduction)
11. [Le proxy (ex‑middleware)](#11-le-proxy)
12. [Lancer et construire l'appli](#12-lancer-et-construire)
13. [Recettes pratiques](#13-recettes-pratiques)
14. [Créer une appli de zéro (squelette minimal)](#14-de-zéro)

---

## 1. La pile technologique

Une appli web moderne, c'est **plusieurs couches empilées**. Ici :

| Couche | Rôle | Dans ce projet |
|---|---|---|
| **Node.js** | Fait tourner du JavaScript **hors navigateur** (sur ta machine / le serveur). Sans lui, pas d'outils. | v22 via `nvm` (voir §12) |
| **npm** | Le gestionnaire de paquets de Node : installe les librairies, lance les scripts. | `package.json` + `package-lock.json` |
| **TypeScript** | Du JavaScript **avec des types** (sécurité, autocomplétion). Se « compile » en JS. | tous les `.ts` / `.tsx` |
| **React** | La librairie qui construit l'interface avec des **composants** réutilisables. | `react`, `react-dom` |
| **JSX** | La syntaxe qui ressemble à du HTML **dans** du JavaScript (voir §5). | tout ce qui est entre `< >` dans les `.tsx` |
| **Next.js** | Le **framework** au‑dessus de React : routage, rendu serveur, optimisation d'images, build… | `next` 16.2.10 |
| **Tailwind CSS** | Le CSS sous forme de petites **classes utilitaires** (`px-6`, `text-white`). | `tailwindcss` v4 |

**Question fréquente : « c'est du TypeScript ou du Next.js ? »**
Les deux, à des niveaux différents. TypeScript est le **langage**. React est la
**librairie d'interface**. Next.js est le **framework** qui organise le tout.
Tailwind est la **façon d'écrire le style**. Ils travaillent ensemble.

Schéma mental :

```
Node.js (moteur)
  └── npm (installe/lance)
       └── Next.js (framework)  ← organise le projet
            ├── React + JSX     ← l'interface
            ├── TypeScript      ← le langage typé
            └── Tailwind        ← le style
```

---

## 2. `package.json`

C'est **la carte d'identité du projet** (`package.json`). Contenu clé :

```jsonc
{
  "scripts": {        // raccourcis lancés avec `npm run <nom>`
    "dev":   "next dev",     // serveur de développement (rechargement à chaud)
    "build": "next build",   // construit la version optimisée de production
    "start": "next start",   // sert la version buildée
    "lint":  "eslint"        // vérifie la qualité du code
  },
  "dependencies": {   // librairies nécessaires EN PRODUCTION
    "next": "16.2.10",
    "react": "19.2.4",
    "react-dom": "19.2.4"
  },
  "devDependencies": { // librairies utiles seulement pour DÉVELOPPER
    "tailwindcss": "^4",
    "typescript": "^5",
    "@types/react": "^19",   // les "types" de React pour TypeScript
    "eslint": "^9"
  }
}
```

- `npm install` lit ce fichier et télécharge tout dans `node_modules/`.
- `package-lock.json` fige les **versions exactes** (à committer, ne pas éditer à la main).
- `^4` = « 4.x.x, la plus récente compatible ». Un numéro sans `^` = version exacte.

---

## 3. Les fichiers de config

À la racine du projet :

| Fichier | Configure… |
|---|---|
| `package.json` | dépendances + scripts (§2) |
| `tsconfig.json` | TypeScript (règles de typage, chemins) |
| `next.config.ts` | Next.js (options du framework) |
| `postcss.config.mjs` | branche **Tailwind** dans le pipeline CSS |
| `eslint.config.mjs` | règles de qualité de code |
| `next-env.d.ts` | types générés par Next (ne pas toucher) |
| `proxy.ts` | redirections serveur (§11) |

> **Tailwind se configure à 2 endroits** : `postcss.config.mjs` (le branchement,
> une ligne) **et** le CSS lui‑même `app/globals.css` (les couleurs/polices, §8).
> En Tailwind **v4**, il n'y a plus de `tailwind.config.js` — tout est dans le CSS.

---

## 4. TypeScript

TypeScript = JavaScript + **annotations de type**. Le type dit « cette variable
contient tel genre de valeur ». Ça attrape les erreurs **avant** l'exécution.

```ts
let nom: string = "Zoubeir";   // string = texte
let annee: number = 2008;      // number = nombre
let actif: boolean = true;     // vrai/faux
```

**Définir la forme d'un objet** avec `type` (voir `app/lib/reportages.ts`) :

```ts
export type Photo = {
  src: string;          // obligatoire
  width: number;
  caption?: string;     // le "?" = optionnel
};
```

**Types réutilisables (génériques)** — notre chaîne bilingue (`app/lib/i18n.ts`) :

```ts
export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];   // -> "fr" | "en"
export type Localized = Record<Locale, string>;  // -> { fr: string; en: string }
```

`|` veut dire « ou » : `Locale` ne peut être QUE `"fr"` ou `"en"`. Si tu tapes
`"es"`, TypeScript refuse. C'est ça, la sécurité de type.

- `.ts` = fichier TypeScript normal. `.tsx` = TypeScript **contenant du JSX** (§5).

---

## 5. React & JSX

**Un composant** = une fonction qui **retourne de l'interface**. Exemple minimal :

```tsx
function Bonjour() {
  return <p className="text-white">Salut</p>;
}
```

Ce `<p>…</p>` **dans** du JavaScript, c'est du **JSX**. Ça *ressemble* à du HTML
mais c'est du JavaScript déguisé : au build, `<p>` devient un appel de fonction
qui produira le vrai HTML. Différences avec le HTML :
- on écrit `className` au lieu de `class` ;
- on peut insérer du JS avec des **accolades** : `<h1>{nom}</h1>` ;
- un composant doit retourner **un seul** élément racine (ou `<>…</>`, un fragment).

**Les props** = les « paramètres » d'un composant. Vois `app/components/Nav.tsx` :

```tsx
export default function Nav({ lang }: { lang: Locale }) {   // reçoit "lang"
  return <header>…</header>;
}
```
et on l'utilise ainsi : `<Nav lang="fr" />`.

**Boucler** sur une liste avec `.map()` (chaque élément a besoin d'une `key` unique) :

```tsx
{reportages.map((r) => (
  <article key={r.slug}>{r.title.fr}</article>
))}
```

---

## 6. Server vs Client

Dans Next.js (App Router), **par défaut un composant s'exécute sur le SERVEUR** :
il produit du HTML, **zéro JavaScript** envoyé au navigateur → plus rapide, meilleur
référencement. C'est le cas de nos pages (`app/[lang]/page.tsx`, etc.).

On bascule un composant **côté navigateur** UNIQUEMENT s'il a besoin
d'**interactivité** (état, clics, hooks). On l'indique par `"use client"` tout en
haut du fichier. Exemples ici :
- `app/components/Nav.tsx` → lit l'URL courante (`usePathname`) ;
- `app/components/Lightbox.tsx` → gère l'ouverture, le clavier, le swipe ;
- `app/components/Reveal.tsx` → anime à l'apparition (`useState`, `useEffect`).

> **Règle d'or** : serveur par défaut ; `"use client"` seulement quand il faut
> réagir à l'utilisateur. On garde ainsi le JavaScript au minimum.

**Astuce vue dans le projet** : la page (serveur) **traduit** les textes puis passe
des **chaînes simples** au composant client. Ainsi le composant client n'a pas
besoin de connaître la langue. Voir `app/[lang]/galerie/[slug]/page.tsx` qui prépare
`photos` puis fait `<ReportageGallery photos={photos} labels={labels} />`.

---

## 7. Le routage

Next.js utilise le **routage par fichiers** : l'**arborescence du dossier `app/`
définit les URLs**. Pas de configuration de routes à écrire.

| Fichier | URL |
|---|---|
| `app/[lang]/page.tsx` | `/fr` et `/en` |
| `app/[lang]/galerie/page.tsx` | `/fr/galerie` |
| `app/[lang]/galerie/[slug]/page.tsx` | `/fr/galerie/la-carriere` |
| `app/[lang]/a-propos/page.tsx` | `/fr/a-propos` |

Règles :
- **un dossier = un segment d'URL** ; `page.tsx` = la page de ce segment.
- **`layout.tsx`** = enveloppe commune (ici la nav + le pied de page, dans
  `app/[lang]/layout.tsx`). Le seul endroit avec `<html>` et `<body>`.
- **`[param]`** = segment **dynamique**. `[lang]` capture `fr`/`en` ;
  `[slug]` capture le nom du reportage. La valeur arrive via `params`.
- **Next 16** : `params` est une **Promise**, donc la page est `async` et on écrit
  `const { lang } = await params;` (piège classique de migration).

**Naviguer** : on utilise `<Link>` (`next/link`) au lieu de `<a>` — navigation
instantanée sans recharger la page :

```tsx
import Link from "next/link";
<Link href={`/${locale}/galerie`}>Voir la galerie</Link>
```

**Générer les pages au build** : `generateStaticParams()` liste les valeurs
possibles d'un `[param]` pour pré‑calculer les pages en HTML statique (ultra‑rapide).
Voir `app/[lang]/galerie/[slug]/page.tsx` :

```ts
export function generateStaticParams() {
  return reportages.map((r) => ({ slug: r.slug }));
}
```

---

## 8. Le CSS

On utilise **Tailwind CSS v4** : au lieu d'écrire des règles CSS, on empile des
**classes utilitaires** directement dans le JSX.

```tsx
<h1 className="mt-3 text-4xl font-bold text-white uppercase">Galerie</h1>
//            ↑marge  ↑taille ↑gras     ↑couleur ↑majuscules
```

Où est le CSS ? **Un seul fichier** : `app/globals.css`. Il contient :

```css
@import "tailwindcss";           /* active Tailwind */

@theme inline {                  /* on relie nos polices aux classes Tailwind */
  --font-sans: var(--font-body);
  --font-display: var(--font-display);
}

:root {                          /* nos "tokens" de couleur, réutilisables */
  --background: #0a0a0a;
  --foreground: #ededed;
}

body { background-color: var(--background); color: var(--foreground); }

.text-display { … }              /* une classe maison réutilisable */
```

- Le **branchement** de Tailwind se fait dans `postcss.config.mjs` (une ligne :
  le plugin `@tailwindcss/postcss`). Tu n'y touches quasi jamais.
- Les **polices** viennent de `next/font` dans `app/[lang]/layout.tsx` (Archivo +
  Space Grotesk), auto‑hébergées au build → rapides, pas de scintillement.
- Le **responsive** se fait par préfixes : `sm:` `lg:` = « à partir de telle
  largeur d'écran ». Ex. `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`.

---

## 9. Les images

On n'utilise **jamais** `<img>` brut, mais le composant `Image` de `next/image`.
Il **redimensionne et compresse** automatiquement chaque photo à la volée (une
source de 2,5 Mo peut être servie en ~40 Ko), et **réserve la place** pour éviter
que la page « saute » pendant le chargement.

```tsx
import Image from "next/image";
<Image src="/photos/43.JPG" alt="…" width={2560} height={1707} sizes="100vw" />
```

- `width`/`height` = dimensions réelles (pour réserver l'espace) — ou `fill` pour
  remplir un parent en `position: relative`.
- `preload` (Next 16, ex‑`priority`) sur **l'image principale** (le hero) pour la
  charger en priorité.
- `sizes` indique la largeur d'affichage selon l'écran → Next sert la bonne résolution.

---

## 10. La traduction (i18n)

**Pas de librairie externe ici** : on a fait une i18n « maison », simple et suffisante.
Trois ingrédients :

**a) La langue est dans l'URL** — `/fr/...` ou `/en/...`. C'est pour ça que TOUT
vit sous le dossier dynamique `app/[lang]/`. La page lit la langue via `params`.

**b) Un dictionnaire** — `app/lib/i18n.ts` : un gros objet avec chaque texte en FR
et EN, plus un petit helper `t()` :

```ts
export const ui = {
  home: { viewGallery: { fr: "Voir la galerie", en: "View gallery" } },
};
export const t = (s, lang) => s[lang];      // t(ui.home.viewGallery, "en") -> "View gallery"
```

Les **contenus** (titres de reportages, légendes) sont bilingues dans
`app/lib/reportages.ts` grâce au type `Localized` (`{ fr, en }`).

**c) Le sélecteur de langue** — dans `app/components/Nav.tsx`, deux liens `fr`/`en`
qui pointent vers **la même page dans l'autre langue** (on remplace juste le
préfixe d'URL).

> Pour de gros projets multilingues, on prendrait une librairie (`next-intl`…).
> Pour un site vitrine, l'approche maison est plus légère et se comprend d'un coup.

---

## 11. Le proxy

Problème : comme tout est sous `/[lang]`, l'URL racine `/` (sans langue) n'existe pas.
Il faut **rediriger** `/` → `/fr`. C'est le rôle du fichier `proxy.ts` (à la racine).

> **Next 16** a renommé l'ancien `middleware.ts` en **`proxy.ts`**. C'est du code
> qui s'exécute **sur le serveur AVANT** d'afficher la page : parfait pour rediriger.

`proxy.ts` (résumé) :
```ts
export function proxy(request) {
  const { pathname } = request.nextUrl;
  // déjà en /fr ou /en ? on laisse passer
  if (locales.some(l => pathname.startsWith(`/${l}`))) return;
  // sinon on détecte la langue du navigateur et on redirige
  request.nextUrl.pathname = `/${detectLocale(request)}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}
export const config = { matcher: ["/((?!_next|.*\\..*).*)"] }; // n'agit pas sur /_next ni les fichiers
```

`matcher` = sur **quelles URLs** le proxy s'exécute. On exclut les fichiers
internes (`_next`) et les fichiers avec extension (les images `/photos/x.jpg`).

⚠️ Le proxy n'est lu **qu'au démarrage** du serveur → si tu le modifies, **relance** `npm run dev`.

---

## 12. Lancer et construire

```bash
npm install       # 1re fois : installe les dépendances
npm run dev       # développement : http://localhost:3000 (rechargement à chaud)
npm run build     # construit la version de production (vérifie aussi les types)
npm run start     # sert la version buildée
```

> **Piège de CETTE machine** : le `node` par défaut est trop vieux (v14) et casse
> le build. Il faut Node 18+. Ici on utilise nvm v22 :
> `export PATH="$HOME/.nvm/versions/node/v22.21.1/bin:$PATH"` avant les commandes,
> ou une bonne fois : `nvm alias default v22.21.1`.

Accéder **depuis le téléphone** (même Wi‑Fi) : `http://<IP-locale-du-PC>:3000`.

---

## 13. Recettes pratiques

**Ajouter une page** (ex. `/fr/tarifs`) : crée `app/[lang]/tarifs/page.tsx` :
```tsx
export default async function Tarifs({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <div className="mx-auto max-w-3xl px-6 py-16"><h1>Tarifs</h1></div>;
}
```
Ajoute aussi son lien dans `app/components/Nav.tsx`.

**Ajouter un reportage** : le contenu **ne vit pas dans le code**. Il est dans
`content/reportages/<slug>.json` — un fichier par reportage, le **nom du fichier
donne l'URL** (`la-carriere.json` → `/fr/galerie/la-carriere`). La page se crée
toute seule.

**Le plus simple — un dossier de photos → un reportage** (un seul commande) :

```bash
npm run import-reportage -- "/chemin/vers/le/dossier" "Titre du reportage"
```
Ça compresse les photos, les range dans `public/photos/<slug>/`, et crée le
`content/reportages/<slug>.json` pré-rempli. Il ne reste qu'à écrire les
titres/légendes dans ce JSON, puis `git add/commit/push`.

**À la main**, si tu préfères :

1. Dépose les photos dans `public/photos/`.
2. Copie un fichier existant dans `content/reportages/` et renomme-le.
3. Remplis les champs :

```jsonc
{
  "title_fr": "La carrière",       // "_fr" / "_en" = les deux langues
  "title_en": "The Quarry",        // si "_en" est vide -> repli auto sur le français
  "cover": "/photos/43.JPG",       // la photo de couverture
  "featured": true,                // apparaît sur l'accueil ("À la une")
  "order": 1,                      // ordre d'affichage dans la galerie
  "summary_fr": "…", "intro_fr": "…",
  "photos": [
    { "src": "/photos/86.jpg", "alt_fr": "…", "caption_fr": "…" }
  ]
}
```

> **Pas de dimensions à saisir** : elles sont lues automatiquement dans le fichier
> image au build (`app/lib/reportages.ts` utilise `sharp`). C'est ce fichier qui
> charge et type le contenu — mais tu n'as normalement plus à y toucher.

**Ajouter un texte d'interface traduit** : ajoute la clé dans `ui` (`app/lib/i18n.ts`)
avec ses versions `fr` et `en`, puis utilise `{t(ui.section.cle, locale)}` dans la page.

---

## 14. De zéro

Pour recréer ce type de projet à partir de rien :

```bash
# 1) Générer un projet Next.js (pose les questions : TypeScript ? Tailwind ? oui)
npx create-next-app@latest mon-site

cd mon-site

# 2) Lancer
npm run dev            # http://localhost:3000
```

`create-next-app` te crée déjà : `package.json`, `tsconfig.json`,
`next.config.ts`, `postcss.config.mjs`, `app/layout.tsx`, `app/page.tsx`,
`app/globals.css`. Le **squelette minimal** d'une appli, c'est exactement ça :

```
mon-site/
├── package.json           # dépendances + scripts
├── tsconfig.json          # config TypeScript
├── next.config.ts         # config Next
├── postcss.config.mjs     # branche Tailwind
└── app/
    ├── layout.tsx         # <html><body> + éléments communs (nav, footer)
    ├── page.tsx           # la page d'accueil "/"
    └── globals.css        # le CSS global (import Tailwind + tokens)
```

À partir de là, tout ce qu'on a fait dans ce projet n'est que l'ajout de :
dossiers de pages (routage), un dossier `lib/` (données + types), un dossier
`components/` (morceaux d'UI réutilisables), le dossier `[lang]/` + `proxy.ts`
(la traduction), et des classes Tailwind (le style).

---

### Récap en une phrase par techno
- **Node/npm** : font tourner les outils et installent les librairies.
- **TypeScript** : le langage, du JS typé et plus sûr.
- **React + JSX** : construisent l'interface avec des composants.
- **Next.js** : le framework — routage par fichiers, rendu serveur, images, build.
- **Tailwind** : le style, en classes utilitaires, configuré dans `app/globals.css`.
- **i18n maison** : langue dans l'URL (`[lang]`) + dictionnaire + `proxy.ts` pour rediriger.

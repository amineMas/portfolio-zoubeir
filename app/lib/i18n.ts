// Internationalisation (FR/EN) — approche « routes localisées » recommandée par
// Next 16 : tout vit sous app/[lang]/, la langue est un segment d'URL (/fr, /en).
// Ce fichier n'est PAS "server-only" : le dictionnaire est minuscule et sert aussi
// à la Nav (composant client) et au sélecteur de langue.

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export function isLocale(x: string): x is Locale {
  return (locales as readonly string[]).includes(x);
}

// Chaîne disponible dans les deux langues.
export type Localized = Record<Locale, string>;
// Petit helper : résout une chaîne localisée pour la langue courante.
export const t = (s: Localized, lang: Locale) => s[lang];

// ─── Dictionnaire d'interface (libellés fixes du site) ──────────────────────
export const ui = {
  meta: {
    // Description affichée dans les résultats Google et les aperçus de partage.
    description: {
      fr: "Zoubeir Souissi, photojournaliste tunisien basé à Tunis, collaborateur de Reuters depuis 2008 : actualité, portraits et reportages. Photographie de presse en Tunisie et à l'international.",
      en: "Zoubeir Souissi, a Tunisian photojournalist based in Tunis, working with Reuters since 2008: news, portraits and reportage. Press photography in Tunisia and worldwide.",
    },
  },
  nav: {
    home: { fr: "Accueil", en: "Home" },
    gallery: { fr: "Galerie", en: "Gallery" },
    about: { fr: "À propos", en: "About" },
    contact: { fr: "Contact", en: "Contact" },
  },
  home: {
    kicker: {
      fr: "Photojournaliste — Reuters depuis 2008",
      en: "Photojournalist — Reuters since 2008",
    },
    tagline: {
      fr: "Actualité, portraits et reportages à travers le monde.",
      en: "News, portraits and reportage around the world.",
    },
    viewGallery: { fr: "Voir la galerie", en: "View gallery" },
    selection: { fr: "Sélection", en: "Selected" },
    featured: { fr: "À la une", en: "Featured" },
    allGallery: { fr: "Toute la galerie", en: "Full gallery" },
  },
  gallery: {
    kicker: { fr: "Travaux", en: "Work" },
    title: { fr: "Galerie", en: "Gallery" },
    intro: {
      fr: "Des reportages photographiques — chaque série raconte une histoire.",
      en: "Photographic reportage — each series tells a story.",
    },
    back: { fr: "Retour à la galerie", en: "Back to gallery" },
  },
  about: {
    kicker: { fr: "Profil", en: "Profile" },
    title: { fr: "À propos", en: "About" },
    lead: {
      fr: "Né en 1968 à Tunis, photojournaliste avec plus de 25 ans d’expérience dans l’actualité politique, les mouvements sociaux et le reportage de guerre.",
      en: "Born in Tunis in 1968, a photojournalist with over 25 years of experience covering political news, social movements and war reportage.",
    },
    body1: {
      fr: "Formé à la photographie argentique en club photo et aguerri par la photographie événementielle, j’ai collaboré avec la presse tunisienne avant de rejoindre l’agence mondiale Reuters en 2008.",
      en: "Trained in film photography at a photo club and seasoned by event photography, I worked with the Tunisian press before joining the global agency Reuters in 2008.",
    },
    body2: {
      fr: "Témoin direct de la révolution tunisienne dès 2010, je documente l’Histoire en mouvement avec un respect strict de l’éthique journalistique et une recherche constante de l’image forte.",
      en: "A direct witness to the Tunisian revolution from 2010, I document history in motion with strict respect for journalistic ethics and a constant pursuit of the powerful image.",
    },
    since: { fr: "Reuters depuis", en: "Reuters since" },
    experience: { fr: "Expérience", en: "Experience" },
    experienceValue: { fr: "25 ans+", en: "25+ yrs" },
    basedIn: { fr: "Basé à", en: "Based in" },
    tunisia: { fr: "Tunis", en: "Tunis" },
  },
  contact: {
    kicker: { fr: "Prise de contact", en: "Get in touch" },
    title: { fr: "Contact", en: "Contact" },
    lead: {
      fr: "Pour toute demande professionnelle — commande, licence d’image ou collaboration :",
      en: "For any professional enquiry — commission, image licensing or collaboration:",
    },
    emailLabel: { fr: "Email", en: "Email" },
    phoneLabel: { fr: "Téléphone / WhatsApp", en: "Phone / WhatsApp" },
    locationLabel: { fr: "Localisation", en: "Location" },
    locationValue: { fr: "Tunis, Tunisie", en: "Tunis, Tunisia" },
  },
  footer: {
    rights: { fr: "Tous droits réservés", en: "All rights reserved" },
  },
  lightbox: {
    close: { fr: "Fermer", en: "Close" },
    prev: { fr: "Photo précédente", en: "Previous photo" },
    next: { fr: "Photo suivante", en: "Next photo" },
    enlarge: { fr: "Agrandir", en: "Enlarge" },
  },
} as const;

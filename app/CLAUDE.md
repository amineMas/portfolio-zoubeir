# Portfolio Zoubeir Souissi — Photojournaliste

## Contexte
Portfolio pour Zoubeir Souissi, photojournaliste tunisien travaillant 
pour Reuters depuis 2008. Cible : clients internationaux (Europe, Asie, Amérique).
Doit inspirer confiance et professionnalisme — c'est un outil de prospection.

## Stack
Next.js 14 (App Router), TypeScript, Tailwind CSS, déploiement Vercel.

## Pages nécessaires
- Accueil : photo forte en hero, nom, titre, tagline
- Galerie : grille de photos, filtrable par catégorie (actualité, portrait, reportage...)
- À propos : bio, expérience Reuters depuis 2008, parcours
- Contact : email, éventuellement formulaire

## Contraintes de design
- Les photos DOIVENT être les héros visuels — texte minimal, sobre
- Fond sombre ou neutre pour ne pas concurrencer les couleurs des photos
- Chargement rapide même avec beaucoup de photos (next/image obligatoire)
- Responsive mobile (clients regardent souvent depuis leur tel)

## Ce que je NE veux PAS pour l'instant
- Pas de CMS/admin — les photos sont ajoutées manuellement dans /public/photos
- Pas de base de données
- Pas d'authentification
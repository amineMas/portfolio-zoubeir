"use client";
// Visionneuse plein écran. Contrôlée par le parent via `index` :
//   - index = null  -> fermée
//   - index = n     -> affiche photos[n]
// Gère : clavier (← → Échap), swipe mobile, verrouillage du scroll de fond,
// focus sur la boîte de dialogue, et fermeture au clic sur le fond.
// Reçoit des photos déjà traduites (ResolvedPhoto) + les libellés localisés.

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { ResolvedPhoto } from "../lib/reportages";

type Labels = { close: string; prev: string; next: string };

export default function Lightbox({
  photos,
  index,
  labels,
  onClose,
  onNavigate,
}: {
  photos: ResolvedPhoto[];
  index: number | null;
  labels: Labels;
  onClose: () => void;
  onNavigate: (next: number) => void;
}) {
  const open = index !== null;
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  // Navigation circulaire (revient au début après la dernière).
  const go = (dir: 1 | -1) => {
    if (index === null) return;
    onNavigate((index + dir + photos.length) % photos.length);
  };

  // Ouverture/fermeture : verrouille le scroll du fond, met le focus dans la
  // modale, et RESTAURE le focus sur l'élément déclencheur à la fermeture.
  // (Dépend de `open` seulement → non perturbé par la navigation entre photos.)
  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.(); // rend le focus à la vignette cliquée
    };
  }, [open]);

  // Clavier : Échap ferme, ← → naviguent, Tab reste piégé dans la modale.
  // (Dépend aussi de `index` pour que `go` utilise la photo courante.)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        // Piège à focus : on boucle sur les boutons de la modale.
        const els = dialogRef.current?.querySelectorAll<HTMLElement>("button");
        if (!els || els.length === 0) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index]);

  if (index === null) return null;
  const photo = photos[index];

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={photo.alt}
      tabIndex={-1}
      onClick={onClose}
      onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); // swipe horizontal
        touchStartX.current = null;
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm sm:p-8"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={labels.close}
        className="absolute top-4 right-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center text-2xl text-white/70 transition-colors hover:text-white"
      >
        ✕
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          go(-1);
        }}
        aria-label={labels.prev}
        className="absolute left-2 z-10 flex h-14 w-14 cursor-pointer items-center justify-center text-3xl text-white/60 transition-colors hover:text-white sm:left-6"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          go(1);
        }}
        aria-label={labels.next}
        className="absolute right-2 z-10 flex h-14 w-14 cursor-pointer items-center justify-center text-3xl text-white/60 transition-colors hover:text-white sm:right-6"
      >
        ›
      </button>

      <figure
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-full max-w-6xl flex-col items-center"
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          className="max-h-[82vh] w-auto object-contain"
          sizes="100vw"
        />
        <figcaption className="mt-4 max-w-2xl text-center text-sm text-zinc-300">
          {photo.category && (
            <span className="text-xs tracking-widest text-zinc-500 uppercase">
              {photo.category}
            </span>
          )}
          {photo.caption && <span className="mt-1 block">{photo.caption}</span>}
          <span className="mt-2 block text-xs text-zinc-600 tabular-nums">
            {index + 1} / {photos.length}
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

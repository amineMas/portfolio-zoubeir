"use client";
// Galerie d'un reportage : photo d'ouverture en grand + masonry aux vrais ratios,
// clic/tap sur une photo -> visionneuse plein écran. Reçoit des photos déjà
// traduites (ResolvedPhoto) et les libellés localisés depuis la page serveur.

import Image from "next/image";
import { useState } from "react";
import type { ResolvedPhoto } from "../lib/reportages";
import Lightbox from "./Lightbox";
import Reveal from "./Reveal";

type Labels = { close: string; prev: string; next: string; enlarge: string };

export default function ReportageGallery({
  photos,
  labels,
}: {
  photos: ResolvedPhoto[];
  labels: Labels;
}) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const lead = photos[0];
  const rest = photos.slice(1);

  return (
    <>
      {/* Photo d'ouverture : grande, pleine largeur, cliquable. */}
      {lead && (
        <Reveal className="mt-10">
          <button
            type="button"
            onClick={() => setLightbox(0)}
            aria-label={`${labels.enlarge} : ${lead.alt}`}
            className="group relative block w-full cursor-pointer overflow-hidden bg-[var(--surface)]"
          >
            <Image
              src={lead.src}
              alt={lead.alt}
              width={lead.width}
              height={lead.height}
              className="h-auto max-h-[78vh] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              sizes="(max-width: 1152px) 100vw, 1152px"
              preload
            />
            {lead.caption && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 sm:p-8">
                <p className="max-w-xl text-lg text-white sm:text-xl">
                  {lead.caption}
                </p>
              </div>
            )}
          </button>
        </Reveal>
      )}

      {/* Le reste en masonry (hauteurs variées = rythme éditorial). */}
      <div className="mt-4 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        {rest.map((photo, i) => {
          const index = i + 1; // décalage : lead = 0
          return (
            <Reveal key={photo.src} className="break-inside-avoid">
              <figure className="group">
                <button
                  type="button"
                  onClick={() => setLightbox(index)}
                  aria-label={`${labels.enlarge} : ${photo.alt}`}
                  className="relative block w-full cursor-pointer overflow-hidden bg-[var(--surface)]"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </button>
                {photo.caption && (
                  <figcaption className="mt-2 text-sm text-zinc-400">
                    {photo.caption}
                  </figcaption>
                )}
              </figure>
            </Reveal>
          );
        })}
      </div>

      <Lightbox
        photos={photos}
        index={lightbox}
        labels={labels}
        onClose={() => setLightbox(null)}
        onNavigate={setLightbox}
      />
    </>
  );
}

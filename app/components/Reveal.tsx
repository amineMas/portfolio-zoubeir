"use client";
// Enrobe un contenu pour le faire apparaître en fondu + léger glissement quand il
// entre dans le champ de vision (IntersectionObserver, sans lib externe).
//
// Principe de sûreté : le contenu ne doit JAMAIS rester invisible. Si le JS ne
// tourne pas, si l'observateur n'existe pas, ou si l'utilisateur préfère moins
// d'animations, on affiche immédiatement. Un filet de sécurité (timeout) garantit
// l'apparition même dans les cas imprévus.

import { useEffect, useRef, useState } from "react";

export default function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number; // ms — décale l'apparition d'éléments successifs (effet "stagger")
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }

    const el = ref.current;
    if (!el) {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShown(true);
          observer.disconnect(); // une seule fois : pas de ré-animation au re-scroll
        }
      },
      // seuil 0 = déclenche dès qu'un pixel est visible (fiable même pour un grand bloc) ;
      // rootMargin négatif = déclenche un peu avant que le bas n'entre à l'écran.
      { threshold: 0, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);

    // Filet de sécurité : si rien ne déclenche l'observateur, on montre quand même.
    const fallback = window.setTimeout(() => setShown(true), 1500);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
      className={`transition-all duration-700 ease-out ${
        shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

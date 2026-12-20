"use client";

import { useEffect, useRef, useState } from "react";
import { GlyphIcon } from "@/components/glyphs";
import { cn } from "@/lib/utils";

/** Hero illyustratsiyalari (glyphs.tsx dagi oddiy chiziqli ikonkalar) — Montaj Club uchun hammasi */
const ART_ALL = ["h-reel", "h-camera", "h-clapper", "h-desk"];
/** Chizilib bo'lgach shuncha turadi, keyin so'nib, keyingisi chiziladi */
const HOLD_MS = 6500;
const OUT_MS = 600;

/**
 * Hero'dagi almashib turuvchi illyustratsiya: har kirganda tasodifiy biridan boshlanadi, keyin navbat bilan
 * almashadi — eskisi sokin so'nadi, yangisi oddiy chiziq animatsiyasi bilan o'zini chizadi va biroz qalin chiziq
 * bilan turadi. Kursor ustida turganda almashmaydi. Harakat kamaytirilgan rejimda faqat tasodifiy bittasi.
 */
export function HeroArt({ className, art = ART_ALL }: { className?: string; art?: string[] }) {
  const ART = art;
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  const hovered = useRef(false);

  useEffect(() => {
    let idx = Math.floor(Math.random() * ART.length);
    setI(idx);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        if (hovered.current) return next();
        setOut(true);
        t = setTimeout(() => {
          idx = (idx + 1) % ART.length;
          setI(idx);
          setOut(false);
          next();
        }, OUT_MS);
      }, HOLD_MS);
    };
    next();
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      aria-hidden
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
      className={cn("glyph-load", out && "glyph-out", className)}
    >
      {/* key — yangi ikonka qayta o'rnatiladi va chizilish animatsiyasi boshidan boshlanadi.
          --glyph-sw 0.3 — katta o'lchamda ham ingichka (~3px) bitta chiziq */}
      <GlyphIcon key={ART[i]} name={ART[i]} className="h-[clamp(11rem,16vw,15rem)] w-[clamp(11rem,16vw,15rem)] [--glyph-sw:0.3]" />
    </div>
  );
}

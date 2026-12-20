import { cn } from "@/lib/utils";

/**
 * Oddiy, bitta chiziqli ikonkalar (Instagram/Threads uslubi): 24×24 to'r, ichi bo'sh, yumaloq uchli kontur.
 * Rangi matn rangidan — mavzu bilan almashadi. Chiziq qalinligi `.glyph` da (`--glyph-sw`), kerak joyda o'zgartiriladi.
 * Har bir chiziq pathLength="1" — hero'da chiziq bo'ylab o'zini chizadi (`.glyph-load`).
 */
const GLYPHS: Record<string, string[]> = {
  // ---- Mijoz uchun qadamlar ----
  /** Montajor tanlang — lupa */
  "c-choose": ["M10.75 3.75a7 7 0 1 1 0 14 7 7 0 0 1 0-14Z", "m15.8 15.8 4.7 4.7"],
  /** Buyurtma bering — qog'oz samolyot */
  "c-order": ["M21 3 10.2 13.8", "M21 3 14.4 21.1 10.2 13.8 2.9 9.6 21 3Z"],
  /** Natijani oling — tayyor video (ekran va play) */
  "c-result": ["M6 4.5h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3Z", "M10 9.2v5.6l4.7-2.8L10 9.2Z"],
  /** Baho bering — yulduz */
  "c-rate": ["M12 3.3l2.65 5.37 5.93.86-4.29 4.18 1.01 5.9L12 16.82l-5.3 2.79 1.01-5.9-4.29-4.18 5.93-.86L12 3.3Z"],

  // ---- Montajor uchun qadamlar ----
  /** Gmail orqali kiring — konvert */
  "e-login": ["M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z", "m3.6 6.6 8.4 6.4 8.4-6.4"],
  /** Portfolio joylang — ishlar to'ri */
  "e-portfolio": [
    "M5 3.5h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 9 10.5H5A1.5 1.5 0 0 1 3.5 9V5A1.5 1.5 0 0 1 5 3.5Z",
    "M15 3.5h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 13.5 9V5A1.5 1.5 0 0 1 15 3.5Z",
    "M5 13.5h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 9 20.5H5A1.5 1.5 0 0 1 3.5 19v-4A1.5 1.5 0 0 1 5 13.5Z",
    "M15 13.5h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5Z",
  ],
  /** Mijoz toping — odamlar */
  "e-clients": [
    "M9 4a3.75 3.75 0 1 1 0 7.5A3.75 3.75 0 0 1 9 4Z",
    "M2.5 20.5a6.5 6.5 0 0 1 13 0",
    "M15.5 4.3a3.75 3.75 0 0 1 0 6.9",
    "M18 14.6a6.5 6.5 0 0 1 3.5 5.9",
  ],
  /** TOP ga chiqing — shohsupa va yuqoriga strelka */
  "e-top": ["M3 21v-6h6V9h6v8h6v4H3Z", "M12 6V2.5", "m9.75 4.75 2.25-2.25 2.25 2.25"],

  // ---- Hero illyustratsiyalari ----
  /** Kinoplyonka g'altagi */
  "h-reel": [
    "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z",
    "M12 10.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z",
    "M12 5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
    "M12 15a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
    "M7 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
    "M17 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
  ],
  /** Videokamera */
  "h-camera": [
    "M5 6h9a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 14 18H5a2.5 2.5 0 0 1-2.5-2.5v-7A2.5 2.5 0 0 1 5 6Z",
    "m16.5 10.5 5-3v9l-5-3",
  ],
  /** Klaper (nusxa taxtasi) */
  "h-clapper": [
    "M3 10.5h18V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8.5Z",
    "M3 10.5 2.4 8a1.5 1.5 0 0 1 1.1-1.8l13.6-3.4a1.5 1.5 0 0 1 1.8 1.1l.6 2.4L3 10.5Z",
    "m8.1 5.1 2.5 3.4",
    "m13.4 3.8 2.5 3.4",
  ],
  /** Montaj stoli — monitor va play */
  "h-desk": [
    "M4.5 3.5h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z",
    "M10.25 7.5v5l4.25-2.5-4.25-2.5Z",
    "M12 16.5v4",
    "M8 20.5h8",
  ],
};

export function GlyphIcon({ name, className }: { name: string; className?: string }) {
  const paths = GLYPHS[name];
  if (!paths) return null;
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("glyph", className)}>
      {paths.map((d) => (
        <path key={d} d={d} pathLength={1} />
      ))}
    </svg>
  );
}

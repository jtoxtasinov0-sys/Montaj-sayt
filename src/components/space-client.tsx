"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { SPACE_COOKIE, SPACE_HOME, SPACE_NAME, SPACES, spaceOfPath, type Space } from "@/lib/space";
import { cn } from "@/lib/utils";
import { LogoMark, Wordmark } from "./logo";
import { PillTrack } from "./pill-track";

const SpaceCtx = createContext<Space>("edit");

/** Hozir ochiq bo'lim (Montaj Club yoki Videograf Club) */
export const useSpace = () => useContext(SpaceCtx);

/** Parda: yopilish animatsiyasi, yangi sahifa ochilgach biroz turish, ochilish animatsiyasi */
const IN_MS = 560;
const HOLD_MS = 260;
const OUT_MS = 700;
/** Sahifa shuncha vaqtda ochilmasa ham parda ochiladi (tarmoq sekin yoki xato) */
const MAX_WAIT_MS = 6000;

type Curtain = { to: Space; phase: "in" | "out" };

/**
 * Bo'limlar: sahifa manzilidan aniqlanadi (lib/space.ts), umumiy sahifalarda (profil, buyurtma, kabinet) —
 * oxirgi ochilgan bo'lim (cookie, server birinchi chizishda ham shuni ko'radi).
 *
 * Boshqa bo'limga o'tadigan har qanday havola (yuqoridagi yorliqlar, menyu, pastki qism, kartalar) bosilganda
 * butun ekranni parda yopadi — unda yangi bo'lim nomi, — yangi sahifa ochilgach parda yuqoriga ochiladi:
 * go'yo boshqa saytga o'tgandek. Harakat kamaytirilgan rejimda parda yo'q, havola odatdagidek ochiladi.
 */
export function SpaceProvider({
  initial,
  tags,
  children,
}: {
  initial: Space;
  /** Pardadagi qisqa izoh: "Montajorlar platformasi" va h.k. */
  tags: Record<Space, string>;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const fromPath = spaceOfPath(path);
  const [last, setLast] = useState(initial);
  // Bo'lim sahifasi ochildi — eslab qolamiz (chizish paytida: qo'shimcha effekt va miltillashsiz)
  if (fromPath && fromPath !== last) setLast(fromPath);
  const space = fromPath ?? last;

  const [curtain, setCurtain] = useState<Curtain | null>(null);
  const readyAt = useRef(0);
  const spaceRef = useRef(space);
  useEffect(() => {
    spaceRef.current = space;
    document.cookie = `${SPACE_COOKIE}=${space}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.dataset.space = space;
  }, [space]);

  // Boshqa bo'limga olib boradigan havolalarni ushlaymiz (capture — Next Link'dan oldin; defaultPrevented ni u hurmat qiladi)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      const to = spaceOfPath(url.pathname);
      if (!to || to === spaceRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      readyAt.current = performance.now() + IN_MS + HOLD_MS;
      setCurtain({ to, phase: "in" });
      router.push(url.pathname + url.search + url.hash);
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  // Yangi bo'lim sahifasi ochildi (yoki kutish vaqti tugadi) — parda ochiladi
  useEffect(() => {
    if (curtain?.phase !== "in") return;
    const open = () => setCurtain({ to: curtain.to, phase: "out" });
    const t =
      space === curtain.to
        ? setTimeout(open, Math.max(0, readyAt.current - performance.now()))
        : setTimeout(open, MAX_WAIT_MS);
    return () => clearTimeout(t);
  }, [curtain, space]);

  useEffect(() => {
    if (curtain?.phase !== "out") return;
    const t = setTimeout(() => setCurtain(null), OUT_MS);
    return () => clearTimeout(t);
  }, [curtain]);

  return (
    <SpaceCtx.Provider value={space}>
      {children}
      {curtain && (
        <div className="space-curtain" data-phase={curtain.phase} aria-hidden>
          <div className="space-curtain-body">
            <LogoMark kind={curtain.to} invert className="h-14 w-14 sm:h-16 sm:w-16" />
            <Wordmark name={SPACE_NAME[curtain.to]} className="text-[clamp(2.6rem,9vw,5.5rem)] leading-none tracking-[-0.05em]" />
            <span className="text-sm opacity-60">{tags[curtain.to]}</span>
          </div>
        </div>
      )}
    </SpaceCtx.Provider>
  );
}

/** Bo'lim belgisi tugma ichida — matn rangini oladi (qora tugmada oq) */
function SpaceIcon({ kind }: { kind: Space }) {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" aria-hidden>
      {kind === "video" ? (
        <>
          <circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="8" cy="8" r="3.6" fill="currentColor" />
        </>
      ) : (
        <path d="M4.6 2.6 13 8l-8.4 5.4Z" fill="currentColor" />
      )}
    </svg>
  );
}

/**
 * Eng tepadagi bo'lim tanlash qatori: ikki katta tugma "Montaj | Videograf" — tanlangani qora.
 * Telefonda to'liq kenglikda (ikki teng yarim), kompyuterda markazda. Bosilganda qora shakl boshqa tugmaga
 * suriladi va parda bilan boshqa bo'limga o'tiladi. Pastga skroll qilinganda yashirinadi, tepaga qaytganda chiqadi.
 */
export function SpaceBar({
  label,
  note,
  names,
  collapsed,
}: {
  label: string;
  note: string;
  names: Record<Space, string>;
  collapsed?: boolean;
}) {
  const space = useSpace();
  return (
    <div className={cn("space-bar", collapsed && "is-collapsed")}>
      <div className="min-h-0 overflow-hidden">
        <div className="container-x grid h-[var(--bar-h)] items-center md:grid-cols-[1fr_auto_1fr] md:gap-6">
          <span className="hidden text-xs text-muted md:block">{label}</span>
          <PillTrack aria-label={label} className="space-switch">
            {SPACES.map((s) => (
              <Link
                key={s}
                href={SPACE_HOME[s]}
                data-pill
                aria-current={s === space ? "page" : undefined}
                className="pill-item space-switch-item"
              >
                <SpaceIcon kind={s} />
                {names[s]}
              </Link>
            ))}
          </PillTrack>
          <span className="hidden text-right text-xs text-muted md:block">{note}</span>
        </div>
      </div>
    </div>
  );
}

/** Yuqori paneldagi logotip — ochiq bo'limning belgisi va nomi, o'sha bo'limning bosh sahifasiga olib boradi */
export function SpaceLogo() {
  const space = useSpace();
  return (
    <Link href={SPACE_HOME[space]} className="group inline-flex min-w-0 items-center gap-2.5" aria-label={SPACE_NAME[space]}>
      <LogoMark kind={space} className="shrink-0 transition-transform duration-500 group-hover:scale-95" />
      <Wordmark name={SPACE_NAME[space]} className="text-[1.08rem] tracking-[-0.04em] sm:text-[1.2rem]" />
    </Link>
  );
}

/** Pastki qismdagi belgi va nom */
export function SpaceBrand() {
  const space = useSpace();
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark kind={space} />
      <span className="text-lg font-light tracking-tight">{SPACE_NAME[space]}</span>
    </div>
  );
}

/** Pastki qismdagi katta yozuv — nom uzunligiga qarab kichrayadi, har qanday nom kenglikka sig'adi */
export function SpaceBigName() {
  const name = SPACE_NAME[useSpace()];
  const vw = Math.min(18.5, 190 / name.length);
  return (
    <p
      aria-hidden
      className="h-display pointer-events-none pb-[0.12em] text-center leading-none whitespace-nowrap text-fg select-none"
      style={{ fontSize: `min(${vw}vw, ${(vw * 12.8).toFixed(1)}px)` }}
    >
      {name}
    </p>
  );
}

/** Ochiq bo'limdagi matn (server ikkala variantni beradi) */
export function SpaceText({ t }: { t: Record<Space, string> }) {
  return <>{t[useSpace()]}</>;
}

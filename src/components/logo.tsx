import Link from "next/link";
import { SITE_NAME } from "@/lib/constants";
import type { Space } from "@/lib/space";
import { cn } from "@/lib/utils";

/**
 * Belgi — oq-qora, mavzu rangini oladi (yorug'da qora, qorong'ida oq):
 *  - edit (Montaj Club) — "play" uchburchagi;
 *  - video (Videograf Club) — yozib olish ("REC") nuqtasi.
 * invert — qora fon ustida (bo'lim almashish pardasi): kvadrat fon rangida, belgi matn rangida.
 */
export function LogoMark({ className, kind = "edit", invert }: { className?: string; kind?: Space; invert?: boolean }) {
  const inner = invert ? "var(--fg)" : "var(--bg)";
  return (
    <svg
      viewBox="0 0 32 32"
      // O'lcham berilmasa — 32px (cn klasslarni birlashtirmaydi, shuning uchun ikki o'lcham to'qnashmasin)
      className={cn(!/(^|\s)(max-\w+:)?h-/.test(className ?? "") && "h-8 w-8", invert ? "text-bg" : "text-fg", className)}
      aria-hidden
    >
      <rect width="32" height="32" rx="9" fill="currentColor" />
      {kind === "video" ? (
        <circle cx="16" cy="16" r="6.4" fill={inner} data-rec="" />
      ) : (
        <path d="M12.5 9.6 23 16l-10.5 6.4Z" fill={inner} />
      )}
    </svg>
  );
}

/** Nomni ikki qismga bo'ladi: birinchi so'z ingichka, qolgani qalin ("Montaj" + " Club") */
function splitName(name: string): [string, string] {
  const i = name.indexOf(" ");
  if (i > 0) return [name.slice(0, i), name.slice(i)];
  if (name.startsWith("Montaj") && name.length > 6) return ["Montaj", name.slice(6)];
  return [name, ""];
}

/** Brend yozuvi — SITE_NAME (yoki bo'lim nomi) dan olinadi */
export function Wordmark({ className, name = SITE_NAME }: { className?: string; name?: string }) {
  const [a, b] = splitName(name);
  return (
    <span className={cn("whitespace-nowrap", className)}>
      <span className="font-light">{a}</span>
      <span className="font-semibold">{b}</span>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label={SITE_NAME}>
      <LogoMark className="transition-transform duration-500 group-hover:scale-95" />
      <Wordmark className="text-[1.2rem] tracking-[-0.04em]" />
    </Link>
  );
}

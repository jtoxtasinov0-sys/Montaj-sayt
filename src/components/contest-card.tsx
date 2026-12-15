import { CalendarClock, Film } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/page-bits";
import { contestPhase, type ContestCard as Row } from "@/lib/contests";
import { fmt, type Dict } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

/** Tanlov kartasi (ro'yxatda): holat, sarlavha, mukofot × soni, muddat, yuborilgan ishlar */
export function ContestCard({ row, d, locale }: { row: Row; d: Dict; locale: string }) {
  const { c } = row;
  const phase = contestPhase(c);
  return (
    <Link href={`/contests/${c.id}`} className="card group flex flex-col gap-4 p-6 transition hover:-translate-y-0.5 hover:border-fg sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap gap-1.5">
            <StatusBadge status={phase} label={d.contests.status[phase]} />
            <span className="chip">{d.categories[c.category] ?? c.category}</span>
          </div>
          <h3 className="text-xl font-medium tracking-tight group-hover:underline group-hover:underline-offset-4 sm:text-2xl">{c.title}</h3>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-4xl font-light tracking-tight">${c.prizeUsd}</div>
          <div className="text-xs text-muted">× {c.winners}</div>
        </div>
      </div>
      <p className="line-clamp-2 text-[0.95rem] leading-relaxed text-muted">{c.description}</p>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-4 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock className="h-4 w-4" /> {formatDate(c.deadline, locale)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Film className="h-4 w-4" /> {fmt(d.contests.entries, { n: c.entryCount })}
        </span>
        <span className="ml-auto truncate">{row.ownerName}</span>
      </div>
    </Link>
  );
}

/** "Qanday ishlaydi" — uch qadam (ro'yxat sahifasi va bosh sahifa uchun) */
export function ContestSteps({ d, className }: { d: Dict; className?: string }) {
  return (
    // Telefonda — yonga suriladigan qator (uchta baland karta ro'yxatni pastga itarmasin), kattaroq ekranda — uch ustun
    <ol
      className={`-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden ${className ?? ""}`}
    >
      {d.contests.steps.map((s, i) => (
        <li key={s.t} className="w-[78%] shrink-0 snap-start rounded-[1.25rem] bg-card-2 p-5 sm:w-auto">
          <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
          <p className="mt-2 font-medium tracking-tight">{s.t}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{s.d}</p>
        </li>
      ))}
    </ol>
  );
}

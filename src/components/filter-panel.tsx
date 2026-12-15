import Link from "next/link";
import { cn } from "@/lib/utils";
import { PillTrack } from "./pill-track";

/**
 * Filtrlar bloki (katalog, buyurtmalar): sahifadan ajralib turadigan kulrang panel. Ichida nomlangan qatorlar —
 * "— Kim kerak", "— Narx bo'limi" — har biri o'z tanlovlari bilan, pastda qidiruv formasi.
 * Ranglar saytniki: panel — kulrang (qorong'i mavzuda to'q kulrang), tanlovlar — oq yo'lak, tanlangani — qora.
 */
export function FilterPanel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("filter-panel", className)}>{children}</div>;
}

/** Panel ichidagi qator: kichik sarlavha (kompyuterda chapda, telefonda tepada) va tanlovlar */
export function FilterRow({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("filter-row", className)}>
      <span className="eyebrow">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export type FilterOption = { key: string; href: string; label: string; on: boolean };

/**
 * Bitta tanlovli guruh — yuqori menyudagi kabi pilla yo'lak: tanlangani qora, boshqasi bosilganda qora shakl
 * o'sha bandga suriladi. Telefonda: `cols` — teng ustunlar (2 yoki 3), aks holda bitta qator, yonga suriladi.
 * Kompyuterda hammasi bitta qatorda (sig'masa — keyingi qatorga o'tadi).
 */
export function FilterPills({ label, options, cols }: { label: string; options: FilterOption[]; cols?: 2 | 3 }) {
  return (
    <PillTrack
      as="div"
      role="group"
      aria-label={label}
      className={cn(
        "filter-track",
        cols && "max-sm:grid max-sm:w-full",
        cols === 3 && "max-sm:grid-cols-3",
        cols === 2 && "max-sm:grid-cols-2",
        !cols && "filter-track-scroll",
      )}
    >
      {options.map((o) => (
        <Link key={o.key} href={o.href} data-pill aria-current={o.on ? "page" : undefined} className="pill-item filter-pill">
          {o.label}
        </Link>
      ))}
    </PillTrack>
  );
}

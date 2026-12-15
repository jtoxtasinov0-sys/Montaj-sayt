import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { EditorCard } from "@/components/editor-card";
import { FilterPanel, FilterPills, FilterRow } from "@/components/filter-panel";
import { Empty, PageHero, Pagination } from "@/components/page-bits";
import { CATEGORY_KEYS, LEVELS, ROLES } from "@/lib/constants";
import { getTiers, listEditors, tierLabel } from "@/lib/data";
import { fmt, getDict, getLocale } from "@/lib/i18n";
import { clampInt } from "@/lib/utils";

type SP = { q?: string; tier?: string; category?: string; level?: string; role?: string; sort?: string; page?: string };

export type CatalogSP = SP;

/**
 * Mutaxassislar katalogi: /editors (hammasi yoki ?role=editor) va /videographers (faqat videograflar).
 * Videograflar alohida manzilda — menyuda o'z bandi yonadi va Google "videograf" so'rovlari uchun alohida sahifa ko'radi.
 */
export async function Catalog({ sp }: { sp: SP }) {
  const filters = {
    q: (sp.q ?? "").trim().slice(0, 60) || undefined,
    tier: sp.tier ? clampInt(sp.tier, 1, 1_000_000, 0) || undefined : undefined,
    category: (CATEGORY_KEYS as readonly string[]).includes(sp.category ?? "") ? sp.category : undefined,
    level: (LEVELS as readonly string[]).includes(sp.level ?? "") ? sp.level : undefined,
    role: (ROLES as readonly string[]).includes(sp.role ?? "") ? sp.role : undefined,
    sort: ["top", "rating", "new", "price_asc", "price_desc"].includes(sp.sort ?? "") ? sp.sort : undefined,
    page: clampInt(sp.page, 1, 500, 1),
  };
  const [d, tiers, res] = await Promise.all([getDict(), getTiers(), listEditors(filters)]);

  const qs = (over: Partial<Record<keyof SP, string | number | undefined>>) => {
    const p = new URLSearchParams();
    const merged = { ...filters, ...over } as Record<string, unknown>;
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "" && !(k === "page" && v === 1)) p.set(k, String(v));
    // Videograflar — o'z manzilida (/videographers), qolganlari — /editors
    const base = p.get("role") === "videographer" ? "/videographers" : "/editors";
    if (base === "/videographers") p.delete("role");
    const s = p.toString();
    return `${base}${s ? `?${s}` : ""}`;
  };

  const filtered = Boolean(filters.q || filters.category || filters.level || filters.tier);

  return (
    <>
      <PageHero
        title={filters.role === "videographer" ? d.editors.titleVideographers : filters.role === "editor" ? d.editors.titleEditors : d.editors.title}
        subtitle={filters.role === "videographer" ? d.editors.subtitleVideographers : d.editors.subtitle}
      />

      <div className="container-x mt-8">
        {/* Filtrlar — sahifadan ajralgan alohida panel: kim kerak, narx bo'limi, qidiruv */}
        <FilterPanel className="fade-up [animation-delay:.16s]">
          <FilterRow label={d.editors.role}>
            <FilterPills
              label={d.editors.role}
              cols={3}
              options={[
                { key: "all", href: qs({ role: undefined, page: 1 }), label: d.common.all, on: !filters.role },
                ...ROLES.map((r) => ({ key: r, href: qs({ role: r, page: 1 }), label: d.rolesPlural[r], on: filters.role === r })),
              ]}
            />
          </FilterRow>
          <FilterRow label={d.editors.tier}>
            <FilterPills
              label={d.editors.tier}
              cols={3}
              options={[
                { key: "all", href: qs({ tier: undefined, page: 1 }), label: d.common.all, on: !filters.tier },
                ...tiers.map((t) => ({ key: String(t.id), href: qs({ tier: t.id, page: 1 }), label: tierLabel(t), on: filters.tier === t.id })),
              ]}
            />
          </FilterRow>

          <form method="get" action="/editors" className="filter-form">
            {filters.tier && <input type="hidden" name="tier" value={filters.tier} />}
            {filters.role && <input type="hidden" name="role" value={filters.role} />}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                name="q"
                defaultValue={filters.q}
                placeholder={d.editors.searchPlaceholder}
                maxLength={60}
                className="input pl-10"
                aria-label={d.common.search}
              />
            </div>
            <select name="category" defaultValue={filters.category ?? ""} className="input select-pick" aria-label={d.editors.category}>
              <option value="">{d.editors.category}: {d.common.all}</option>
              {CATEGORY_KEYS.map((c) => (
                <option key={c} value={c}>
                  {d.categories[c]}
                </option>
              ))}
            </select>
            <select name="level" defaultValue={filters.level ?? ""} className="input select-pick" aria-label={d.editors.level}>
              <option value="">{d.editors.level}: {d.common.all}</option>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {d.levels[l]}
                </option>
              ))}
            </select>
            <select name="sort" defaultValue={filters.sort ?? "top"} className="input select-pick" aria-label={d.editors.sort}>
              <option value="top">{d.editors.sortTop}</option>
              <option value="rating">{d.editors.sortRating}</option>
              <option value="new">{d.editors.sortNew}</option>
              <option value="price_asc">{d.editors.sortPriceAsc}</option>
              <option value="price_desc">{d.editors.sortPriceDesc}</option>
            </select>
            <button className="btn btn-primary h-[2.9rem]">
              <SlidersHorizontal className="h-4 w-4" /> {d.common.apply}
            </button>
          </form>
        </FilterPanel>

        <div className="mt-8 mb-4 flex min-h-9 items-center justify-between gap-4">
          <span className="text-sm text-muted">{fmt(d.editors.results, { n: res.total })}</span>
          {filtered && (
            <Link
              href={qs({ q: undefined, category: undefined, level: undefined, tier: undefined, sort: undefined, page: 1 })}
              className="btn btn-ghost btn-sm"
            >
              <X className="h-3.5 w-3.5" /> {d.common.reset}
            </Link>
          )}
        </div>

        {res.items.length === 0 ? (
          <Empty>{d.editors.empty}</Empty>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {res.items.map((e) => (
              <EditorCard key={e.id} e={e} d={d} />
            ))}
          </div>
        )}
        <Pagination page={res.page} pages={res.pages} href={(p) => qs({ page: p })} labels={{ prev: d.common.prev, next: d.common.next }} />
      </div>
    </>
  );
}

import { CalendarClock, MessageSquare, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FilterPanel, FilterPills, FilterRow } from "@/components/filter-panel";
import { Empty, PageHero, Pagination } from "@/components/page-bits";
import { CATEGORY_KEYS, SERVICES } from "@/lib/constants";
import { getTiers, listOpenJobs, tierLabel } from "@/lib/data";
import { fmt, getDict, getLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { clampInt, formatDate } from "@/lib/utils";

type SP = { tier?: string; category?: string; service?: string; page?: string };

export async function generateMetadata(): Promise<Metadata> {
  const [d, locale] = await Promise.all([getDict(), getLocale()]);
  return pageMeta({ title: d.meta.jobsTitle, description: d.meta.jobsDescription, path: "/jobs", locale });
}

export default async function JobsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const f = {
    tier: sp.tier ? clampInt(sp.tier, 1, 1_000_000, 0) || undefined : undefined,
    category: (CATEGORY_KEYS as readonly string[]).includes(sp.category ?? "") ? sp.category : undefined,
    service: (SERVICES as readonly string[]).includes(sp.service ?? "") ? sp.service : undefined,
    page: clampInt(sp.page, 1, 500, 1),
  };
  const [d, locale, tiers, res] = await Promise.all([getDict(), getLocale(), getTiers(), listOpenJobs(f)]);
  const qs = (over: Partial<typeof f>) => {
    const m = { ...f, ...over };
    const p = new URLSearchParams();
    if (m.tier) p.set("tier", String(m.tier));
    if (m.category) p.set("category", m.category);
    if (m.service) p.set("service", m.service);
    if (m.page && m.page > 1) p.set("page", String(m.page));
    const s = p.toString();
    return `/jobs${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageHero title={d.jobs.title} subtitle={d.jobs.subtitle}>
        <Link href="/orders/new" className="btn btn-primary">
          <Plus className="h-4 w-4" /> {d.jobs.post}
        </Link>
      </PageHero>

      <div className="container-x mt-8">
        {/* Filtrlar — sahifadan ajralgan alohida panel: narx bo'limi, kim kerak, yo'nalish */}
        <FilterPanel className="fade-up mb-8 [animation-delay:.16s]">
          <FilterRow label={d.editors.tier}>
            <FilterPills
              label={d.editors.tier}
              cols={3}
              options={[
                { key: "all", href: qs({ tier: undefined, page: 1 }), label: d.common.all, on: !f.tier },
                ...tiers.map((t) => ({ key: String(t.id), href: qs({ tier: t.id, page: 1 }), label: tierLabel(t), on: f.tier === t.id })),
              ]}
            />
          </FilterRow>
          <FilterRow label={d.order.service}>
            <FilterPills
              label={d.order.service}
              cols={2}
              options={[
                { key: "all", href: qs({ service: undefined, page: 1 }), label: d.common.all, on: !f.service },
                ...SERVICES.map((s) => ({ key: s, href: qs({ service: s, page: 1 }), label: d.services[s], on: f.service === s })),
              ]}
            />
          </FilterRow>
          <FilterRow label={d.editors.category}>
            <FilterPills
              label={d.editors.category}
              options={[
                { key: "all", href: qs({ category: undefined, page: 1 }), label: d.common.all, on: !f.category },
                ...CATEGORY_KEYS.map((c) => ({ key: c, href: qs({ category: c, page: 1 }), label: d.categories[c], on: f.category === c })),
              ]}
            />
          </FilterRow>
        </FilterPanel>

        {res.items.length === 0 ? (
          <Empty>
            <p>{d.jobs.empty}</p>
            <Link href="/orders/new" className="btn btn-primary btn-sm mt-4">
              {d.jobs.post}
            </Link>
          </Empty>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {res.items.map((j) => (
              <Link key={j.id} href={`/orders/${j.id}`} className="card group flex flex-col gap-4 p-6 transition hover:-translate-y-0.5 hover:border-fg sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      <span className="chip">{d.services[j.service] ?? j.service}</span>
                      <span className="chip">{d.categories[j.category] ?? j.category}</span>
                    </div>
                    <h3 className="text-xl font-medium tracking-tight group-hover:underline group-hover:underline-offset-4 sm:text-2xl">{j.title}</h3>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-4xl font-light tracking-tight">${j.budgetUsd}</div>
                    <div className="text-xs text-muted">{d.jobs.budget}</div>
                  </div>
                </div>
                <p className="line-clamp-3 text-[0.95rem] leading-relaxed text-muted">{j.description}</p>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-4 text-sm text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock className="h-4 w-4" /> {d.jobs.deadline}: {formatDate(j.deadline, locale)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MessageSquare className="h-4 w-4" /> {fmt(d.jobs.proposals, { n: j.proposalCount })}
                  </span>
                  <span className="ml-auto">
                    {j.clientName} · {formatDate(j.createdAt, locale)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
        <Pagination page={res.page} pages={res.pages} href={(p) => qs({ page: p })} labels={{ prev: d.common.prev, next: d.common.next }} />
      </div>
    </>
  );
}

import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContestCard, ContestSteps } from "@/components/contest-card";
import { Empty, PageHero } from "@/components/page-bits";
import { getCurrentUser, getEditorProfileByUser } from "@/lib/auth/current";
import { listFinishedContests, listMyContests, listOpenContests } from "@/lib/contests";
import { getDict, getLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [d, locale] = await Promise.all([getDict(), getLocale()]);
  return pageMeta({ title: d.meta.contestsTitle, description: d.meta.contestsDescription, path: "/contests", locale });
}

/** Montaj Club: tanlovlar — blogerlar videosidan reels, eng yaxshilariga mukofot */
export default async function ContestsPage() {
  const [d, locale, me] = await Promise.all([getDict(), getLocale(), getCurrentUser()]);
  const editor = me ? await getEditorProfileByUser(me.id) : null;
  const [open, finished, mine] = await Promise.all([
    listOpenContests(),
    listFinishedContests(),
    me ? listMyContests(me.id, editor?.id ?? null) : Promise.resolve([]),
  ]);

  const grid = "grid gap-3 md:grid-cols-2";
  return (
    <>
      <PageHero title={d.contests.title} subtitle={d.contests.subtitle}>
        <Link href="/contests/new" className="btn btn-primary">
          <Plus className="h-4 w-4" /> {d.contests.post}
        </Link>
      </PageHero>

      <div className="container-x mt-8 space-y-14">
        <ContestSteps d={d} className="fade-up [animation-delay:.16s]" />

        {mine.length > 0 && (
          <section>
            <h2 className="mb-4 text-2xl font-medium tracking-tight">{d.contests.mine}</h2>
            <div className={grid}>
              {mine.map((r) => (
                <ContestCard key={r.c.id} row={r} d={d} locale={locale} />
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="mb-4 text-2xl font-medium tracking-tight">{d.contests.open}</h2>
          {open.length === 0 ? (
            <Empty>
              <p>{d.contests.empty}</p>
              <Link href="/contests/new" className="btn btn-primary btn-sm mt-4">
                {d.contests.post}
              </Link>
            </Empty>
          ) : (
            <div className={grid}>
              {open.map((r) => (
                <ContestCard key={r.c.id} row={r} d={d} locale={locale} />
              ))}
            </div>
          )}
        </section>

        {finished.length > 0 && (
          <section>
            <h2 className="mb-4 text-2xl font-medium tracking-tight">{d.contests.finished}</h2>
            <div className={grid}>
              {finished.map((r) => (
                <ContestCard key={r.c.id} row={r} d={d} locale={locale} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

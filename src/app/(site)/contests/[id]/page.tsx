import { CalendarClock, Check, ExternalLink, Film, Trophy } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { closeContest, pickEntry, submitEntry } from "@/actions/contests";
import { Avatar } from "@/components/avatar";
import { BackButton } from "@/components/back-button";
import { ActionForm, SubmitButton } from "@/components/form";
import { Empty, Field, StatusBadge } from "@/components/page-bits";
import { getCurrentUser, getEditorProfileByUser } from "@/lib/auth/current";
import { contestPhase, getContest, listEntries, listWinners, type EntryRow } from "@/lib/contests";
import { fmt, getDict, getLocale, type Dict } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (!UUID.test(id)) return {};
  const [row, d, locale] = await Promise.all([getContest(id), getDict(), getLocale()]);
  if (!row || row.c.status === "CANCELLED") return { robots: { index: false } };
  return pageMeta({
    title: `${row.c.title} — ${d.contests.title}`,
    description: row.c.description.slice(0, 160),
    path: `/contests/${id}`,
    locale,
  });
}

/** Havola — yangi oynada, saytimiz manzili uzatilmaydi */
const EXT = { target: "_blank", rel: "noopener noreferrer nofollow" } as const;

export default async function ContestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [row, me, d, locale] = await Promise.all([getContest(id), getCurrentUser(), getDict(), getLocale()]);
  if (!row) notFound();
  const { c } = row;
  const t = d.contests;
  const phase = contestPhase(c);
  const isOwner = me?.id === c.clientId;
  const isAdmin = me?.role === "ADMIN";
  if (c.status === "CANCELLED" && !isOwner && !isAdmin) notFound();
  const editor = me && !isOwner ? await getEditorProfileByUser(me.id) : null;

  const [entries, mine, winners] = await Promise.all([
    isOwner || isAdmin ? listEntries(c.id) : Promise.resolve([]),
    editor ? listEntries(c.id, editor.id) : Promise.resolve([]),
    c.winnerCount > 0 ? listWinners(c.id) : Promise.resolve([]),
  ]);
  const canPick = isOwner && c.status === "OPEN" && c.winnerCount < c.winners;
  const left = c.winners - c.winnerCount;

  return (
    <>
      <section className="border-b border-line">
        <div className="container-x pt-24 pb-12 sm:pt-28">
          <BackButton fallback="/contests" label={d.common.back} className="fade-up mb-6 sm:mb-8" />
          <div className="fade-up flex flex-wrap items-center gap-2">
            <StatusBadge status={phase} label={t.status[phase]} />
            <span className="chip">{d.categories[c.category] ?? c.category}</span>
          </div>
          <div className="mt-4 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h1 className="h-hero fade-up max-w-3xl text-[clamp(2rem,4.5vw,3.6rem)]">{c.title}</h1>
            <div className="fade-up shrink-0 text-left md:text-right">
              <div className="text-5xl font-extralight tracking-tighter">
                ${c.prizeUsd} <span className="text-2xl text-muted">× {c.winners}</span>
              </div>
              <div className="text-sm text-muted">
                {t.prizeLabel} — {t.perWinner}
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="h-4 w-4" /> {t.deadline}: {formatDate(c.deadline, locale)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Film className="h-4 w-4" /> {fmt(t.entries, { n: c.entryCount })}
            </span>
            <span>{fmt(t.winnersCount, { n: c.winners })}</span>
          </div>
        </div>
      </section>

      <div className="container-x mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <div className="card p-6">
            <p className="leading-relaxed whitespace-pre-line text-muted">{c.description}</p>
            <a href={c.sourceUrl} {...EXT} className="btn btn-primary mt-6">
              <ExternalLink className="h-4 w-4" /> {t.source}
            </a>
          </div>

          {/* Bloger: yuborilgan ishlar va tanlash */}
          {(isOwner || isAdmin) && (
            <section className="card p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-medium tracking-tight">
                  {t.entriesTitle} <span className="text-muted">({entries.length})</span>
                </h2>
                {canPick && <span className="text-sm text-muted">{fmt(t.left, { n: left })}</span>}
              </div>
              {isOwner && c.status === "OPEN" && <p className="mt-2 text-sm text-muted">{t.ownerHint}</p>}
              {entries.length === 0 ? (
                <Empty className="mt-5">{t.noEntries}</Empty>
              ) : (
                <ul className="mt-5 divide-y divide-line">
                  {entries.map((e) => (
                    <EntryItem key={e.id} e={e} d={d} locale={locale} pick={canPick} prize={c.prizeUsd} owner={isOwner} />
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Montajor: ish yuborish */}
          {!isOwner && (
            <section className="card p-6">
              <h2 className="text-xl font-medium tracking-tight">{t.submitTitle}</h2>
              {phase !== "OPEN" ? (
                <p className="mt-3 text-sm text-muted">{t.closed}</p>
              ) : !me ? (
                <Link href={`/login?next=${encodeURIComponent(`/contests/${c.id}`)}`} className="btn btn-primary mt-4">
                  {t.loginToJoin}
                </Link>
              ) : !editor ? (
                <Link href="/dashboard/profile" className="btn btn-primary mt-4">
                  {t.needProfile}
                </Link>
              ) : (
                <ActionForm action={submitEntry.bind(null, c.id)} resetOnSuccess className="mt-4 space-y-4">
                  <p className="text-sm text-muted">{t.submitHint}</p>
                  <Field label={t.fUrl}>
                    <input name="url" type="url" required maxLength={500} placeholder="https://" className="input" />
                  </Field>
                  <Field label={`${t.fNote} (${d.common.optional})`}>
                    <textarea name="note" maxLength={500} rows={2} className="input" />
                  </Field>
                  <SubmitButton>{d.common.submit}</SubmitButton>
                </ActionForm>
              )}
              {mine.length > 0 && (
                <div className="mt-6 border-t border-line pt-5">
                  <p className="text-sm font-medium">{t.myEntries}</p>
                  <ul className="mt-2 divide-y divide-line">
                    {mine.map((e) => (
                      <li key={e.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 text-sm">
                        {/* Havola o'z qatorida — "Tanlandi" va "Buyurtma" yonida qisilib qolmasin */}
                        <a href={e.url} {...EXT} className="w-full min-w-0 truncate underline-offset-4 hover:underline">
                          {e.url}
                        </a>
                        <span className="mr-auto text-muted">{formatDate(e.createdAt, locale)}</span>
                        {e.isWinner && (
                          <span className="chip border-fg bg-fg text-bg">
                            <Trophy className="h-3 w-3" /> {t.picked}
                          </span>
                        )}
                        {e.orderId && (
                          <Link href={`/orders/${e.orderId}`} className="btn btn-ghost btn-sm">
                            {t.openOrder}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="h-fit space-y-4">
          <div className="card p-5">
            <p className="eyebrow">{t.by}</p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar name={row.ownerName || "?"} image={row.ownerImage} size={40} />
              <span className="font-medium">{row.ownerName}</span>
            </div>
          </div>

          {winners.length > 0 && (
            <div className="card p-5">
              <p className="flex items-center gap-2 font-medium">
                <Trophy className="h-4 w-4" /> {t.winners}
              </p>
              <ul className="mt-3 space-y-2.5">
                {winners.map((w, i) => (
                  <li key={`${w.slug}-${i}`}>
                    <Link href={`/editors/${w.slug}`} className="flex items-center gap-3 text-sm hover:underline">
                      <Avatar name={w.name} avatarKey={w.avatarKey} image={w.userImage} size={32} />
                      {w.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="card p-5">
            <p className="font-medium">{t.rules}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {t.rulesList.map((r) => (
                <li key={r}>— {r}</li>
              ))}
            </ul>
          </div>

          {/* Yakunlash (kamida bitta tanlangan bo'lsa) yoki bekor qilish (hech biri tanlanmagan bo'lsa; admin — har doim) */}
          {(isOwner || isAdmin) && c.status === "OPEN" && (
            <div className="grid gap-2">
              {isOwner && c.winnerCount > 0 && (
                <ActionForm
                  action={closeContest.bind(null, c.id, "finish")}
                  confirm={{ text: t.finishConfirm, yes: t.finish, no: d.common.no }}
                >
                  <SubmitButton className="w-full">{t.finish}</SubmitButton>
                </ActionForm>
              )}
              {(c.winnerCount === 0 || isAdmin) && (
                <ActionForm
                  action={closeContest.bind(null, c.id, "cancel")}
                  confirm={{ text: t.cancelConfirm, yes: t.cancel, no: d.common.no }}
                >
                  <SubmitButton variant="ghost" className="w-full text-danger">
                    {t.cancel}
                  </SubmitButton>
                </ActionForm>
              )}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

/** Bloger ko'radigan ish: montajor, havola, izoh va "Tanlash" */
function EntryItem({
  e,
  d,
  locale,
  pick,
  prize,
  owner,
}: {
  e: EntryRow;
  d: Dict;
  locale: string;
  pick: boolean;
  prize: number;
  owner: boolean;
}) {
  const t = d.contests;
  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={e.editorName} avatarKey={e.avatarKey} image={e.userImage} size={40} />
        <div className="min-w-0">
          <Link href={`/editors/${e.editorSlug}`} className="font-medium hover:underline">
            {e.editorName}
          </Link>
          <p className="text-xs text-muted">{formatDate(e.createdAt, locale)}</p>
          {e.note && <p className="mt-1 text-sm whitespace-pre-line text-muted">{e.note}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a href={e.url} {...EXT} className="btn btn-ghost btn-sm">
          <ExternalLink className="h-3.5 w-3.5" /> {t.view}
        </a>
        {e.isWinner ? (
          <>
            <span className="chip border-fg bg-fg text-bg">
              <Check className="h-3 w-3" /> {t.picked}
            </span>
            {e.orderId && owner && (
              <Link href={`/orders/${e.orderId}`} className="btn btn-ghost btn-sm">
                {t.openOrder}
              </Link>
            )}
          </>
        ) : (
          pick && (
            <ActionForm
              action={pickEntry.bind(null, e.id)}
              confirm={{ text: fmt(t.pickConfirm, { prize: `$${prize}` }), yes: t.pickYes, no: d.common.no }}
            >
              <SubmitButton size="sm">
                <Trophy className="h-3.5 w-3.5" /> {t.pick}
              </SubmitButton>
            </ActionForm>
          )
        )}
      </div>
    </li>
  );
}

import type { Metadata } from "next";
import { createContest } from "@/actions/contests";
import { ContestSteps } from "@/components/contest-card";
import { ActionForm, SubmitButton } from "@/components/form";
import { Field, PageHero } from "@/components/page-bits";
import { requireUser } from "@/lib/auth/current";
import { CATEGORY_KEYS } from "@/lib/constants";
import { CONTEST_MAX_WINNERS } from "@/lib/contests";
import { getDict } from "@/lib/i18n";

export const metadata: Metadata = { robots: { index: false } };

export default async function NewContestPage() {
  await requireUser("/contests/new");
  const d = await getDict();
  const t = d.contests;
  const tomorrow = new Date(Date.now() + 86_400_000 + 5 * 3_600_000).toISOString().slice(0, 10);
  const inWeek = new Date(Date.now() + 7 * 86_400_000 + 5 * 3_600_000).toISOString().slice(0, 10);

  return (
    <>
      <PageHero title={t.newTitle} subtitle={t.newSubtitle} back={{ href: "/contests", label: d.common.back }} />
      <div className="container-x mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <ActionForm action={createContest} className="card space-y-5 p-6 sm:p-8">
          <Field label={t.fTitle}>
            <input name="title" required minLength={5} maxLength={120} placeholder={t.fTitlePh} className="input" />
          </Field>
          <Field label={t.fSource} hint={t.fSourceHint}>
            <input name="sourceUrl" type="url" required maxLength={500} placeholder="https://" className="input" />
          </Field>
          <Field label={t.fDesc}>
            <textarea name="description" required minLength={10} maxLength={4000} rows={5} placeholder={t.fDescPh} className="input" />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={d.order.category}>
              <select name="category" className="input" defaultValue="reels">
                {CATEGORY_KEYS.map((c) => (
                  <option key={c} value={c}>
                    {d.categories[c]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t.fDeadline}>
              <input name="deadline" type="date" required min={tomorrow} defaultValue={inWeek} className="input" />
            </Field>
            <Field label={t.fWinners}>
              <input name="winners" type="number" required min={1} max={CONTEST_MAX_WINNERS} defaultValue={3} className="input" />
            </Field>
            <Field label={t.fPrize}>
              <input name="prizeUsd" type="number" required min={2} max={5000} defaultValue={10} className="input" />
            </Field>
          </div>
          <SubmitButton size="lg" className="w-full sm:w-auto">
            {t.create}
          </SubmitButton>
        </ActionForm>

        <aside className="h-fit space-y-4">
          <ContestSteps d={d} className="max-lg:hidden sm:!grid-cols-1 [&>li]:!w-auto" />
          <div className="card p-5">
            <p className="font-medium">{t.rules}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {t.rulesList.map((r) => (
                <li key={r}>— {r}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}

"use server";

import { and, count, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { contestEntries, contests, editorProfiles, orders } from "@/db/schema";
import type { ActionState } from "@/lib/action-types";
import { audit } from "@/lib/audit";
import { invalidate } from "@/lib/cache";
import { CATEGORY_KEYS } from "@/lib/constants";
import { maskContacts } from "@/lib/contacts";
import { CONTEST_MAX_ENTRIES, CONTEST_MAX_WINNERS } from "@/lib/contests";
import { getContactsHidden } from "@/lib/data";
import { fmt } from "@/lib/i18n";
import { notifyContestEntry, notifyOrder } from "@/lib/notify";
import { postSystemMessage } from "@/lib/order-room";
import { endOfDayInDays, endOfDayTashkent, fail, guarded, isHttpsUrl, ok, str } from "./_helpers";

const uuid = z.uuid();

function refresh(contestId?: string) {
  revalidatePath("/contests");
  if (contestId) revalidatePath(`/contests/${contestId}`);
}

const contestSchema = z.object({
  title: z.string().min(5).max(120),
  description: z.string().min(10).max(4000),
  sourceUrl: z.string().refine(isHttpsUrl),
  category: z.enum(CATEGORY_KEYS),
  winners: z.coerce.number().int().min(1).max(CONTEST_MAX_WINNERS),
  prizeUsd: z.coerce.number().int().min(2).max(5000),
});

/** Bloger tanlov e'lon qiladi */
export async function createContest(_prev: ActionState, fd: FormData): Promise<ActionState> {
  let newId: string | null = null;
  const res = await guarded({ key: "contest-create", limit: 5, windowMs: 3_600_000 }, async ({ user, d }) => {
    const parsed = contestSchema.safeParse({
      title: str(fd, "title"),
      description: str(fd, "description"),
      sourceUrl: str(fd, "sourceUrl"),
      category: str(fd, "category") || "reels",
      winners: str(fd, "winners"),
      prizeUsd: str(fd, "prizeUsd"),
    });
    if (!parsed.success) return fail(parsed.error.issues.some((i) => i.path[0] === "sourceUrl") ? d.errors.badUrl : d.errors.validation);
    const deadline = endOfDayTashkent(str(fd, "deadline"));
    if (!deadline || deadline.getTime() < Date.now() || deadline.getTime() > Date.now() + 90 * 86_400_000) {
      return fail(d.errors.deadlinePast);
    }
    const [c] = await db
      .insert(contests)
      .values({ ...parsed.data, clientId: user.id, deadline })
      .returning({ id: contests.id });
    newId = c.id;
    refresh();
    return ok(d.common.saved);
  });
  if (newId) redirect(`/contests/${newId}`);
  return res;
}

/** Montajor ishini (reels havolasini) yuboradi */
export async function submitEntry(contestId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  return guarded({ key: "contest-entry", limit: 30, windowMs: 3_600_000 }, async ({ user, d }) => {
    if (!uuid.safeParse(contestId).success) return fail(d.errors.notFound);
    const [editor] = await db.select().from(editorProfiles).where(eq(editorProfiles.userId, user.id)).limit(1);
    if (!editor || !editor.isPublished || editor.isHidden) return fail(d.errors.notEditor);
    const url = str(fd, "url");
    if (!isHttpsUrl(url)) return fail(d.errors.badUrl);
    // Izohda telefon va Telegram yashiriladi — muloqot saytda qolsin
    const rawNote = str(fd, "note").slice(0, 500);
    const note = rawNote ? ((await getContactsHidden()) ? maskContacts(rawNote).text : rawNote) : null;

    const res = await db.transaction(async (tx) => {
      const [c] = await tx.select().from(contests).where(eq(contests.id, contestId)).for("update");
      if (!c) return "notFound" as const;
      if (c.clientId === user.id) return "self" as const;
      if (c.status !== "OPEN" || c.deadline.getTime() <= Date.now()) return "closed" as const;
      const [{ n }] = await tx
        .select({ n: count() })
        .from(contestEntries)
        .where(and(eq(contestEntries.contestId, contestId), eq(contestEntries.editorId, editor.id)));
      if (n >= CONTEST_MAX_ENTRIES) return "limit" as const;
      await tx.insert(contestEntries).values({ contestId, editorId: editor.id, url, note });
      await tx
        .update(contests)
        .set({ entryCount: sql`${contests.entryCount} + 1`, updatedAt: new Date() })
        .where(eq(contests.id, contestId));
      return c;
    });
    if (res === "notFound") return fail(d.errors.notFound);
    if (res === "self") return fail(d.errors.selfEntry);
    if (res === "closed") return fail(d.errors.contestClosed);
    if (res === "limit") return fail(fmt(d.errors.entryLimit, { max: CONTEST_MAX_ENTRIES }));
    after(() => notifyContestEntry(res.clientId, res.id, res.title, editor.displayName));
    refresh(contestId);
    return ok(d.contests.sent);
  });
}

/**
 * Bloger ishni tanlaydi: montajor bilan buyurtma ochiladi — ish allaqachon "topshirilgan" holatda (havolasi bilan).
 * Bloger uni odatdagidek qabul qiladi (yoki qayta ishlashni so'raydi) va baho beradi; to'lov — loyiha xonasida.
 * Kerakli sondagi ish tanlansa, tanlov o'zi yakunlanadi.
 */
export async function pickEntry(entryId: string, _prev: ActionState, _fd: FormData): Promise<ActionState> {
  return guarded({ key: "contest-pick", limit: 40, windowMs: 3_600_000 }, async ({ user, d }) => {
    if (!uuid.safeParse(entryId).success) return fail(d.errors.notFound);
    const res = await db.transaction(async (tx) => {
      const [e] = await tx.select().from(contestEntries).where(eq(contestEntries.id, entryId)).limit(1);
      if (!e) return "notFound" as const;
      const [c] = await tx.select().from(contests).where(eq(contests.id, e.contestId)).for("update");
      if (!c || c.clientId !== user.id) return "notFound" as const;
      if (c.status !== "OPEN") return "closed" as const;
      if (e.isWinner) return "done" as const;
      if (c.winnerCount >= c.winners) return "full" as const;

      const now = new Date();
      const description = [c.description, "", `${d.contests.fSource}: ${c.sourceUrl}`, e.note ? `\n${e.note}` : null]
        .filter((x) => x !== null)
        .join("\n");
      const [o] = await tx
        .insert(orders)
        .values({
          clientId: c.clientId,
          editorId: e.editorId,
          title: fmt(d.contests.orderTitle, { title: c.title }).slice(0, 160),
          description: description.slice(0, 4000),
          category: c.category,
          service: "edit",
          budgetUsd: c.prizeUsd,
          agreedPriceUsd: c.prizeUsd,
          // Ish tayyor: muddat — qabul qilish uchun 3 kun
          deadline: endOfDayInDays(3),
          status: "DELIVERED",
          isPublic: false,
          deliveryUrl: e.url,
          acceptedAt: now,
          firstDeliveredAt: now,
          deliveredAt: now,
        })
        .returning({ id: orders.id });
      await tx.update(contestEntries).set({ isWinner: true, orderId: o.id }).where(eq(contestEntries.id, e.id));
      const full = c.winnerCount + 1 >= c.winners;
      await tx
        .update(contests)
        .set({
          winnerCount: sql`${contests.winnerCount} + 1`,
          updatedAt: now,
          ...(full && { status: "DONE" as const, finishedAt: now }),
        })
        .where(eq(contests.id, c.id));
      return { orderId: o.id, contestId: c.id };
    });
    if (res === "notFound") return fail(d.errors.notFound);
    if (res === "closed") return fail(d.errors.contestClosed);
    if (res === "done") return ok(d.contests.picked);
    if (res === "full") return fail(d.errors.winnersFull);
    await postSystemMessage(res.orderId, "contest").catch((e) => console.error("[room] sys message", e));
    after(() => notifyOrder(res.orderId, "contest_won", user.id));
    invalidate("stats:");
    refresh(res.contestId);
    revalidatePath("/dashboard/orders");
    return ok(d.contests.picked);
  });
}

/** Bloger tanlovni yakunlaydi (kamida bitta ish tanlangan bo'lsa) yoki bekor qiladi (hali hech biri tanlanmagan bo'lsa). Admin — istalganini */
export async function closeContest(contestId: string, mode: "finish" | "cancel", _prev: ActionState, _fd: FormData): Promise<ActionState> {
  return guarded({ key: "contest-close", limit: 20, windowMs: 3_600_000 }, async ({ user, d, ip }) => {
    if (!uuid.safeParse(contestId).success) return fail(d.errors.notFound);
    const [c] = await db.select().from(contests).where(eq(contests.id, contestId)).limit(1);
    const isAdmin = user.role === "ADMIN";
    if (!c || (c.clientId !== user.id && !isAdmin)) return fail(d.errors.notFound);
    if (c.status !== "OPEN") return fail(d.errors.contestClosed);
    if (mode === "finish" && c.winnerCount === 0) return fail(d.errors.validation);
    if (mode === "cancel" && c.winnerCount > 0 && !isAdmin) return fail(d.errors.forbidden);
    await db
      .update(contests)
      .set({ status: mode === "finish" ? "DONE" : "CANCELLED", finishedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(contests.id, contestId), eq(contests.status, "OPEN")));
    if (isAdmin && c.clientId !== user.id) {
      await audit({ actorId: user.id, action: `contest.${mode}`, targetType: "contest", targetId: contestId, ip });
    }
    refresh(contestId);
    return ok(d.common.saved);
  });
}

import "server-only";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { contestEntries, contests, editorProfiles, users, type Contest } from "@/db/schema";

/** Bitta montajor bitta tanlovga shuncha ishgacha yuboradi (bloger 10 ta reels so'rasa — bitta montajor hammasini qila oladi) */
export const CONTEST_MAX_ENTRIES = 10;
/** Tanlovda ko'pi bilan shuncha ish tanlanadi */
export const CONTEST_MAX_WINNERS = 20;

/** Ko'rinadigan holat: OPEN — ishlar qabul qilinmoqda, JUDGING — muddat tugagan, bloger tanlamoqda */
export type ContestPhase = "OPEN" | "JUDGING" | "DONE" | "CANCELLED";
export function contestPhase(c: Pick<Contest, "status" | "deadline">): ContestPhase {
  if (c.status !== "OPEN") return c.status;
  return c.deadline.getTime() > Date.now() ? "OPEN" : "JUDGING";
}

const card = {
  c: contests,
  ownerName: users.name,
  ownerImage: users.image,
};

export type ContestCard = { c: Contest; ownerName: string; ownerImage: string | null };

/** Ochiq tanlovlar: avval ishlar qabul qilinayotganlar (muddati yaqinlari oldinda), keyin g'olib tanlanayotganlar */
export async function listOpenContests(limit = 60): Promise<ContestCard[]> {
  return db
    .select(card)
    .from(contests)
    .innerJoin(users, eq(users.id, contests.clientId))
    .where(eq(contests.status, "OPEN"))
    .orderBy(sql`${contests.deadline} < now()`, contests.deadline)
    .limit(limit);
}

export async function listFinishedContests(limit = 6): Promise<ContestCard[]> {
  return db
    .select(card)
    .from(contests)
    .innerJoin(users, eq(users.id, contests.clientId))
    .where(eq(contests.status, "DONE"))
    .orderBy(desc(contests.finishedAt))
    .limit(limit);
}

/** Foydalanuvchi e'lon qilgan va (montajor bo'lsa) ish yuborgan tanlovlar */
export async function listMyContests(userId: string, editorId: string | null): Promise<ContestCard[]> {
  const entered = editorId
    ? db.selectDistinct({ id: contestEntries.contestId }).from(contestEntries).where(eq(contestEntries.editorId, editorId))
    : null;
  return db
    .select(card)
    .from(contests)
    .innerJoin(users, eq(users.id, contests.clientId))
    .where(entered ? sql`${contests.clientId} = ${userId} OR ${inArray(contests.id, entered)}` : eq(contests.clientId, userId))
    .orderBy(desc(contests.createdAt))
    .limit(30);
}

export async function getContest(id: string): Promise<ContestCard | null> {
  const rows = await db.select(card).from(contests).innerJoin(users, eq(users.id, contests.clientId)).where(eq(contests.id, id)).limit(1);
  return rows[0] ?? null;
}

export type EntryRow = {
  id: string;
  url: string;
  note: string | null;
  isWinner: boolean;
  orderId: string | null;
  createdAt: Date;
  editorId: string;
  editorName: string;
  editorSlug: string;
  avatarKey: string | null;
  userImage: string | null;
};

/** Tanlov ishlari; editorId berilsa — faqat shu montajorniki */
export async function listEntries(contestId: string, editorId?: string): Promise<EntryRow[]> {
  return db
    .select({
      id: contestEntries.id,
      url: contestEntries.url,
      note: contestEntries.note,
      isWinner: contestEntries.isWinner,
      orderId: contestEntries.orderId,
      createdAt: contestEntries.createdAt,
      editorId: contestEntries.editorId,
      editorName: editorProfiles.displayName,
      editorSlug: editorProfiles.slug,
      avatarKey: editorProfiles.avatarKey,
      userImage: users.image,
    })
    .from(contestEntries)
    .innerJoin(editorProfiles, eq(editorProfiles.id, contestEntries.editorId))
    .innerJoin(users, eq(users.id, editorProfiles.userId))
    .where(editorId ? and(eq(contestEntries.contestId, contestId), eq(contestEntries.editorId, editorId)) : eq(contestEntries.contestId, contestId))
    .orderBy(desc(contestEntries.isWinner), desc(contestEntries.createdAt));
}

/** G'oliblar (hammaga ko'rinadi — faqat ism va profil, ish havolasisiz) */
export async function listWinners(contestId: string) {
  return db
    .select({ name: editorProfiles.displayName, slug: editorProfiles.slug, avatarKey: editorProfiles.avatarKey, userImage: users.image })
    .from(contestEntries)
    .innerJoin(editorProfiles, eq(editorProfiles.id, contestEntries.editorId))
    .innerJoin(users, eq(users.id, editorProfiles.userId))
    .where(and(eq(contestEntries.contestId, contestId), eq(contestEntries.isWinner, true)))
    .orderBy(contestEntries.createdAt);
}

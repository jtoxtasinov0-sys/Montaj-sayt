/**
 * Sayt ikki "bo'lim"dan iborat — xuddi ikki alohida sayt kabi, lekin ranglar bir xil:
 *  - edit  — Montaj Club: montajorlar, montaj buyurtmalari, tanlovlar (/, /editors, /jobs, /contests);
 *  - video — Videograf Club: videograflar, syomka buyurtmalari (/videograf, /videographers, /videograf/jobs).
 * Umumiy sahifalar (profil, buyurtma, kabinet, kirish) oxirgi ochilgan bo'limda ko'rinadi (cookie `space`).
 */
import { SITE_NAME, VIDEO_SITE_NAME } from "./constants";

export const SPACES = ["edit", "video"] as const;
export type Space = (typeof SPACES)[number];

export const SPACE_COOKIE = "space";

/** Har bir bo'limning o'z nomi (logotip, parda, pastki qism) */
export const SPACE_NAME: Record<Space, string> = { edit: SITE_NAME, video: VIDEO_SITE_NAME };

export const SPACE_HOME: Record<Space, string> = { edit: "/", video: "/videograf" };
export const SPACE_CATALOG: Record<Space, string> = { edit: "/editors", video: "/videographers" };
export const SPACE_JOBS: Record<Space, string> = { edit: "/jobs", video: "/videograf/jobs" };
export const SPACE_HOW: Record<Space, string> = { edit: "/#how", video: "/videograf#how" };

/** Bo'limdagi mutaxassis turi (profil `roles`) */
export const SPACE_ROLE = { edit: "editor", video: "videographer" } as const satisfies Record<Space, string>;
/** Bo'limda ko'rinadigan buyurtmalar (`orders.service`): "both" — ikkala bo'limda ham */
export const SPACE_SERVICES: Record<Space, string[]> = { edit: ["edit", "both"], video: ["shoot", "both"] };
/** Bo'limdan "Buyurtma berish" — xizmat turi oldindan tanlangan */
export const SPACE_DEFAULT_SERVICE: Record<Space, string> = { edit: "edit", video: "shoot" };

export function isSpace(v: unknown): v is Space {
  return v === "edit" || v === "video";
}

/** Sahifa qaysi bo'limga tegishli; umumiy sahifalar — null */
export function spaceOfPath(path: string): Space | null {
  if (path === "/videograf" || path.startsWith("/videograf/") || path === "/videographers") return "video";
  if (path === "/" || path === "/editors" || path === "/jobs" || path === "/contests" || path.startsWith("/contests/")) return "edit";
  return null;
}

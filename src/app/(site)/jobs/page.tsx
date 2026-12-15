import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDict, getLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { JobsBoard, type JobsSP } from "./jobs-board";

export async function generateMetadata(): Promise<Metadata> {
  const [d, locale] = await Promise.all([getDict(), getLocale()]);
  return pageMeta({ title: d.meta.jobsTitle, description: d.meta.jobsDescription, path: "/jobs", locale });
}

/** Montaj Club buyurtmalari (syomka buyurtmalari — /videograf/jobs) */
export default async function JobsPage({ searchParams }: { searchParams: Promise<JobsSP & { service?: string }> }) {
  const sp = await searchParams;
  // Eski havola (?service=shoot) — syomka buyurtmalari endi Videograf Club'da
  if (sp.service === "shoot") redirect("/videograf/jobs");
  return <JobsBoard sp={sp} space="edit" />;
}

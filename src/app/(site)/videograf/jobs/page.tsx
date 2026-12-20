import type { Metadata } from "next";
import { VIDEO_SITE_NAME } from "@/lib/constants";
import { getDict, getLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { JobsBoard, type JobsSP } from "../../jobs/jobs-board";

export async function generateMetadata(): Promise<Metadata> {
  const [d, locale] = await Promise.all([getDict(), getLocale()]);
  const m = d.video.meta;
  return pageMeta({ title: `${m.jobsTitle} - ${VIDEO_SITE_NAME}`, description: m.jobsDescription, path: "/videograf/jobs", locale, absoluteTitle: true });
}

/** Videograf Club: syomka buyurtmalari */
export default async function VideoJobsPage({ searchParams }: { searchParams: Promise<JobsSP> }) {
  return <JobsBoard sp={await searchParams} space="video" />;
}

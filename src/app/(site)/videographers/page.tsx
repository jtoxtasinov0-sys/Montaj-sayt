import type { Metadata } from "next";
import { VIDEO_SITE_NAME } from "@/lib/constants";
import { getDict, getLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { Catalog, type CatalogSP } from "../editors/catalog";

export async function generateMetadata(): Promise<Metadata> {
  const [d, locale] = await Promise.all([getDict(), getLocale()]);
  return pageMeta({
    title: `${d.editors.titleVideographers} — ${VIDEO_SITE_NAME}`,
    description: d.editors.subtitleVideographers,
    path: "/videographers",
    locale,
    absoluteTitle: true,
  });
}

/** Videograf Club: videograflar katalogi */
export default async function VideographersPage({ searchParams }: { searchParams: Promise<CatalogSP> }) {
  return <Catalog sp={await searchParams} space="video" />;
}

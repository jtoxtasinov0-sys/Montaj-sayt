import type { Metadata } from "next";
import { SpaceHome } from "@/components/home/space-home";
import { VIDEO_SITE_NAME } from "@/lib/constants";
import { getDict, getLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [d, locale] = await Promise.all([getDict(), getLocale()]);
  const m = d.video.meta;
  return pageMeta({ title: `${VIDEO_SITE_NAME} — ${m.title}`, description: m.description, path: "/videograf", locale, absoluteTitle: true });
}

/** Videograf Club bosh sahifasi — alohida "sayt" kabi: o'z logotipi, menyusi, matnlari va mutaxassislari */
export default function VideografHomePage() {
  return <SpaceHome space="video" />;
}

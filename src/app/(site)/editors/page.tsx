import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDict, getLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { Catalog, type CatalogSP } from "./catalog";

export async function generateMetadata(): Promise<Metadata> {
  const [d, locale] = await Promise.all([getDict(), getLocale()]);
  // Filtr/sahifa parametrlari bilan ochilsa ham canonical — /editors (Google dublikat sahifa deb hisoblamaydi)
  return pageMeta({ title: d.meta.editorsTitle, description: d.meta.editorsDescription, path: "/editors", locale });
}

/** Montaj Club: montajorlar. Eski havolalar (?role=videographer) — Videograf Club katalogiga */
export default async function EditorsPage({ searchParams }: { searchParams: Promise<CatalogSP> }) {
  const sp = await searchParams;
  if (sp.role === "videographer") {
    const { role: _role, ...rest } = sp;
    const q = new URLSearchParams(Object.entries(rest).filter((e): e is [string, string] => typeof e[1] === "string")).toString();
    redirect(`/videographers${q ? `?${q}` : ""}`);
  }
  return <Catalog sp={sp} space="edit" />;
}

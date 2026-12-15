import { cookies } from "next/headers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SpaceProvider } from "@/components/space-client";
import { getDict } from "@/lib/i18n";
import { isSpace, SPACE_COOKIE } from "@/lib/space";

/**
 * Ikki bo'lim (Montaj Club / Videograf Club) — bitta layout: yuqori panel, menyu va pastki qism ochiq bo'limga
 * qarab o'zgaradi (SpaceProvider). Umumiy sahifalar uchun oxirgi bo'lim cookie'dan olinadi.
 * main'dagi yuqori bo'shliq — eng tepadagi bo'lim yorliqlari qatori uchun (--bar-h).
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [jar, d] = await Promise.all([cookies(), getDict()]);
  const saved = jar.get(SPACE_COOKIE)?.value;
  return (
    <SpaceProvider initial={isSpace(saved) ? saved : "edit"} tags={d.space.tag}>
      <SiteHeader />
      <main className="min-h-[70vh] pt-[var(--bar-h)]">{children}</main>
      <SiteFooter />
    </SpaceProvider>
  );
}

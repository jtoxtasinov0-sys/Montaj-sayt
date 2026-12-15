import Link from "next/link";
import { getDict } from "@/lib/i18n";
import { SPACE_CATALOG, SPACE_HOME, SPACE_JOBS, SPACE_NAME } from "@/lib/space";
import { InstallAppButton } from "./pwa";
import { SpaceBigName, SpaceBrand, SpaceText } from "./space-client";

const LINK = "text-muted transition hover:text-fg";

export async function SiteFooter() {
  const d = await getDict();
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-24 overflow-hidden">
      <span data-reveal="line" className="block h-px bg-line-strong" aria-hidden />
      {/* Ikkala bo'lim havolalari yonma-yon — bitta platforma, ikki "sayt" */}
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div data-reveal className="col-span-2 max-w-sm md:col-span-1">
          <SpaceBrand />
          <p className="mt-4 text-sm leading-relaxed text-muted">{d.footer.about}</p>
        </div>
        <div data-reveal style={{ "--d": "100ms" } as React.CSSProperties}>
          <p className="mb-4 text-xs tracking-widest text-muted uppercase">{SPACE_NAME.edit}</p>
          <ul className="space-y-2.5 text-sm">
            <li><Link className={LINK} href={SPACE_CATALOG.edit}>{d.nav.editors}</Link></li>
            <li><Link className={LINK} href={SPACE_JOBS.edit}>{d.nav.jobs}</Link></li>
            <li><Link className={LINK} href="/contests">{d.nav.contests}</Link></li>
            <li><Link className={LINK} href="/orders/new?service=edit">{d.nav.postJob}</Link></li>
            <li><Link className={LINK} href={SPACE_HOME.edit}>{SPACE_NAME.edit} →</Link></li>
          </ul>
        </div>
        <div data-reveal style={{ "--d": "160ms" } as React.CSSProperties}>
          <p className="mb-4 text-xs tracking-widest text-muted uppercase">{SPACE_NAME.video}</p>
          <ul className="space-y-2.5 text-sm">
            <li><Link className={LINK} href={SPACE_CATALOG.video}>{d.nav.videographers}</Link></li>
            <li><Link className={LINK} href={SPACE_JOBS.video}>{d.video.jobs.title}</Link></li>
            <li><Link className={LINK} href="/orders/new?service=shoot">{d.video.postJob}</Link></li>
            <li><Link className={LINK} href={SPACE_HOME.video}>{SPACE_NAME.video} →</Link></li>
          </ul>
        </div>
        <div data-reveal style={{ "--d": "220ms" } as React.CSSProperties}>
          <p className="mb-4 text-xs tracking-widest text-muted uppercase">{d.footer.company}</p>
          <ul className="space-y-2.5 text-sm">
            <li><Link className={LINK} href="/dashboard/profile">{d.nav.becomeEditor}</Link></li>
            <li><Link className={LINK} href="/dashboard/promote">{d.nav.top}</Link></li>
            <li><Link className={LINK} href="/terms">{d.footer.terms}</Link></li>
            <li><Link className={LINK} href="/privacy">{d.footer.privacy}</Link></li>
          </ul>
        </div>
      </div>
      <div data-reveal="fade" className="container-x" style={{ "--d": "250ms" } as React.CSSProperties}>
        <SpaceBigName />
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted sm:flex-row">
          <span>
            © {year} <SpaceText t={SPACE_NAME} />. {d.footer.rights}
          </span>
          <span className="flex items-center gap-4">
            <InstallAppButton
              label={d.pwa.footerInstall}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-fg transition hover:border-fg"
            />
            <span>uz · ru · en</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

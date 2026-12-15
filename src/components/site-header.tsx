import { LayoutDashboard, Shield } from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/current";
import { fmt, getDict, getLocale } from "@/lib/i18n";
import { SPACE_CATALOG, SPACE_DEFAULT_SERVICE, SPACE_HOME, SPACE_HOW, SPACE_JOBS, SPACE_NAME, type Space } from "@/lib/space";
import { Avatar } from "./avatar";
import { HeaderShell, MobileMenu, NavPills, type SpaceNav } from "./header-client";
import { InstallAppButton } from "./pwa";
import { LangSwitcher } from "./lang-switcher";
import { PresencePing } from "./presence-ping";
import { SpaceLogo } from "./space-client";
import { ThemeToggle } from "./theme-toggle";

export async function SiteHeader() {
  const [d, locale, user] = await Promise.all([getDict(), getLocale(), getCurrentUser()]);
  // Har bir bo'lim — o'z menyusi: Montaj Club'da montajorlar va montaj buyurtmalari, Videograf Club'da — syomka
  const menu = (s: Space) => [
    { href: SPACE_CATALOG[s], label: s === "video" ? d.nav.videographers : d.nav.editors },
    { href: SPACE_JOBS[s], label: s === "video" ? d.video.jobs.title : d.nav.jobs },
    // Tanlovlar (bloger videosidan reels) — montaj ishi, faqat Montaj Club'da
    ...(s === "edit" ? [{ href: "/contests", label: d.nav.contests }] : []),
    { href: SPACE_HOW[s], label: d.nav.how },
    { href: "/dashboard/promote", label: d.nav.top },
  ];
  const nav: SpaceNav = { edit: menu("edit"), video: menu("video") };
  const postJob = (s: Space) => ({
    href: `/orders/new?service=${SPACE_DEFAULT_SERVICE[s]}`,
    label: s === "video" ? d.video.postJob : d.nav.postJob,
  });
  const mobileNav: SpaceNav = { edit: [...nav.edit, postJob("edit")], video: [...nav.video, postJob("video")] };
  const cross = {
    edit: { href: SPACE_HOME.video, label: fmt(d.space.cross.video.cta, { name: SPACE_NAME.video }) },
    video: { href: SPACE_HOME.edit, label: fmt(d.space.cross.edit.cta, { name: SPACE_NAME.edit }) },
  };

  const account = user ? (
    <div className="flex items-center gap-2">
      {user.role === "ADMIN" && (
        // Telefonda tor joy: u yerda admin tugmasi menyu ichida va kabinetda bor
        <Link href="/admin" className="btn btn-ghost btn-sm max-sm:hidden" title={d.common.admin}>
          <Shield className="h-4 w-4" />
          {/* lg'da yuqori menyu pillalari chiqadi — joy tor, shuning uchun u yerda faqat belgi */}
          <span className="hidden md:inline lg:hidden xl:inline">{d.common.admin}</span>
        </Link>
      )}
      <Link href="/dashboard" className="btn btn-ghost btn-sm pl-1.5" title={d.common.dashboard}>
        <Avatar name={user.name || user.email} image={user.image} size={28} />
        <span className="hidden sm:inline">{d.common.dashboard}</span>
      </Link>
    </div>
  ) : (
    // 360px dan tor ekranda sig'maydi — u yerda "Kirish" menyu ichida
    <Link href="/login" className="btn btn-primary btn-sm max-[359px]:hidden">
      {d.common.login}
    </Link>
  );

  return (
    <HeaderShell bar={{ label: d.space.pick, note: d.space.oneAccount, names: d.space.short }}>
      {user && <PresencePing />}
      <div className="container-x flex items-center justify-between gap-3">
        <SpaceLogo />
        <NavPills nav={nav} />
        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <LangSwitcher current={locale} label={d.common.language} />
          </div>
          <ThemeToggle label={d.common.theme} />
          {account}
          <MobileMenu
            nav={mobileNav}
            cross={cross}
            label={d.common.menu}
            footer={
              <>
                <LangSwitcher current={locale} label={d.common.language} />
                {/* Yuqori panelda joy tor — ilovani o'rnatish tugmasi telefonda shu menyuda, kompyuterda bosh sahifa va kabinetda */}
                <InstallAppButton label={d.pwa.footerInstall} className="btn btn-ghost btn-lg" iconClassName="h-5 w-5" />
                {user?.role === "ADMIN" && (
                  <Link href="/admin" className="btn btn-ghost btn-lg">
                    <Shield className="h-5 w-5" /> {d.common.admin}
                  </Link>
                )}
                {user ? (
                  <Link href="/dashboard" className="btn btn-primary btn-lg">
                    <LayoutDashboard className="h-5 w-5" /> {d.common.dashboard}
                  </Link>
                ) : (
                  <Link href="/login" className="btn btn-primary btn-lg">
                    {d.common.login}
                  </Link>
                )}
              </>
            }
          />
        </div>
      </div>
    </HeaderShell>
  );
}

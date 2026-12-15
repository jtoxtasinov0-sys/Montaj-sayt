import { Avatar } from "@/components/avatar";
import { AvailableToast } from "@/components/home/available-toast";
import { Hero } from "@/components/home/hero";
import { ScrollRibbon } from "@/components/home/scroll-ribbon";
import {
  ContestsPromo,
  CrossSpaceSection,
  FaqSection,
  HowItWorks,
  PromoSection,
  ReviewsSection,
  ShowcaseSection,
  StatsStrip,
  TiersSection,
  TopEditorsSection,
} from "@/components/home/sections";
import { HOME_TOP_COUNT } from "@/lib/constants";
import { getHomeStats, getPlans, getRecentReviews, getTierCounts, getTiers, getTopEditors } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { forSpace } from "@/lib/i18n/space";
import type { Space } from "@/lib/space";

/**
 * Bo'lim bosh sahifasi — Montaj Club (/) va Videograf Club (/videograf) bir xil tuzilishda,
 * lekin o'z matnlari, mutaxassislari, statistikasi, buyurtmalari va baholari bilan.
 */
export async function SpaceHome({ space, head }: { space: Space; head?: React.ReactNode }) {
  const [base, stats, top, tiers, counts, plans, reviews] = await Promise.all([
    getDict(),
    getHomeStats(space),
    getTopEditors(HOME_TOP_COUNT, space),
    getTiers(),
    getTierCounts(space),
    getPlans(),
    getRecentReviews(6, space),
  ]);
  const d = forSpace(base, space);
  const available = top.find((e) => e.isAvailable);

  return (
    // isolate + relative: skroll lentasi (-z-10) shu blok ichida, kontent ortida chiziladi
    <div className="relative isolate">
      {head}
      <ScrollRibbon />
      <Hero d={d} space={space} />
      <StatsStrip d={d} s={stats} />
      <TopEditorsSection d={d} editors={top} space={space} />
      <TiersSection d={d} tiers={tiers} counts={counts} space={space} />
      <ShowcaseSection d={d} space={space} />
      {/* Blogerlar uchun tanlovlar — montaj ishi, faqat Montaj Club'da */}
      {space === "edit" && <ContestsPromo d={d} />}
      {/* Ko'p beriladigan savollar — taxlanadigan kartalar */}
      <FaqSection d={d} />
      {/* "Qanday ishlaydi" — sherik taklifi bilan pastroqqa tushirildi */}
      <HowItWorks d={d} space={space} />
      <PromoSection d={d} plans={plans} />
      <ReviewsSection d={d} items={reviews} />
      {/* Ikkinchi bo'limga taklif: montajdan — syomkaga, syomkadan — montajga */}
      <CrossSpaceSection d={d} to={space === "edit" ? "video" : "edit"} />
      {available && (
        <AvailableToast
          name={available.displayName}
          slug={available.slug}
          avatar={<Avatar name={available.displayName} avatarKey={available.avatarKey} image={available.userImage} size={40} />}
          text={d.hero.toastText}
          cta={d.hero.toastCta}
          closeLabel={d.common.close}
        />
      )}
    </div>
  );
}

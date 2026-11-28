import StoryGrid from "@/components/StoryGrid";
import SiteHeader from "@/components/SiteHeader";
import Localize from "@/components/Localize";
import PlanningHero from "@/components/home/PlanningHero";
import FeaturedTools from "@/components/home/FeaturedTools";
import PlanningAnalytics from "@/components/PlanningAnalytics";
import styles from "@/components/home/home-sections.module.css";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { jsonLdGraph, serializeJsonLd, webPageJsonLd } from "@/lib/structured-data";

export default function Home({ locale = "tc" }: { locale?: Locale }) {
  const homeDescription = L("按幼稚园、小学和中学查找香港学校资料与深度报告，比较课程、学费、校网和升学路径，并使用小一派位及择校工具。", locale);
  const homeJsonLd = jsonLdGraph(locale, [
    webPageJsonLd({
      path: "/",
      title: L("香港学校资料与升学规划｜港学荟", locale),
      description: homeDescription,
      locale,
    }),
  ]);

  return (
    <Localize locale={locale}>
    <main className="home-parent-edition w-full">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd) }} />
      <SiteHeader locale={locale} home />
      <PlanningAnalytics surface="home" />

      <PlanningHero locale={locale} />
      <FeaturedTools locale={locale} />

      <StoryGrid locale={locale} />


      <footer className={styles.footer}>
        <strong>{L("港学荟", locale)}</strong>
        <p>{L("平台评级供家长选校参考。招生安排以学校当届公告为准。", locale)}</p>
        <a href={localeHref("/about/data-methodology", locale)}>{L("资料来源与评级方法", locale)} →</a>
        <a href={localeHref("/questions", locale)}>{L("面试题库", locale)} →</a>
      </footer>
    </main>
    </Localize>
  );
}

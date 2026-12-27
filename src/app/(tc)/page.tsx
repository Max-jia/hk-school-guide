import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import StoryGrid from "@/components/StoryGrid";
import SiteHeader from "@/components/SiteHeader";
import Localize from "@/components/Localize";
import PlanningHero from "@/components/home/PlanningHero";
import FeaturedTools from "@/components/home/FeaturedTools";
import PlanningAnalytics from "@/components/PlanningAnalytics";
import styles from "@/components/home/home-sections.module.css";
import { L, languageAlternates, localeHref, type Locale } from "@/lib/i18n";
import { jsonLdGraph, serializeJsonLd, webPageJsonLd } from "@/lib/structured-data";

export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  const inherited = (await parent).openGraph;
  return {
    openGraph: { ...inherited, url: "/" },
    alternates: {
      canonical: "/",
      languages: {
        ...languageAlternates("/"),
        en: "/en",
      },
    },
  };
}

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
      <SiteHeader locale={locale} />
      <PlanningAnalytics surface="home" />

      <PlanningHero locale={locale} />
      <FeaturedTools locale={locale} />

      <StoryGrid locale={locale} />


      <footer className={styles.footer}>
        <strong>{L("港学荟", locale)}</strong>
        <p>{L("平台评级供家长选校参考。招生安排以学校当届公告为准。", locale)}</p>
        <a href={localeHref("/schools", locale)}>{L("三学段名录", locale)}</a>
        <a href={localeHref("/lists", locale)}>{L("公开数据专题", locale)}</a>
        <a href={localeHref("/estates", locale)}>{L("屋苑校网", locale)}</a>
        <a href={localeHref("/questions", locale)}>{L("面试题库", locale)}</a>
        {locale === "sc" && <Link href="/cn/new-arrivals">{L("内地家庭来港问答", locale)}</Link>}
        <a href={localeHref("/about", locale)}>{L("关于港学荟", locale)}</a>
        <a href={localeHref("/about/data-methodology", locale)}>{L("资料来源与评级方法", locale)}</a>
        <a href={localeHref("/contact", locale)}>{L("联络与更正", locale)}</a>
        <a href={localeHref("/partners", locale)}>{L("商务合作", locale)}</a>
        <a href={localeHref("/privacy", locale)}>{L("隐私说明", locale)}</a>
        <a href={localeHref("/terms", locale)}>{L("使用与引用条款", locale)}</a>
      </footer>
    </main>
    </Localize>
  );
}

import Image from "next/image";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { REPORT_COUNT } from "@/lib/report-count";
import HomeSchoolSearch from "./HomeSchoolSearch";
import styles from "./school-finder.module.css";

const directories = [
  ["幼稚园", "/schools/kindergarten/directory"],
  ["小学", "/schools/primary/directory"],
  ["中学", "/schools/secondary/directory"],
  ["按地区", "/districts"],
] as const;

const quickPicks = [
  ["2027/28 報名放榜日曆", "/tools/admissions-calendar-2027"],
  ["地址查小一校網", "/tools/school-net-map"],
  ["41 校網九龍城", "/lists/primary-net-41"],
  ["439 校中學 DSE 透明度", "/lists/secondary-emi-dse-2026"],
  ["直私小學 5 年學費", "/lists/primary-fee-changes"],
  ["15 年升學總帳", "/tools/hk-education-cost-calculator"],
] as const;

export default function PlanningHero({ locale = "tc" }: { locale?: Locale }) {
  const t = (text: string) => L(text, locale);
  return <section className={styles.hero} aria-labelledby="school-finder-title">
    <div className={styles.layout}>
      <div className={styles.finder}>
        <h1 id="school-finder-title">{t("查找香港学校")}</h1>
        <p className={styles.lead}>
          {t(`覆蓋全港幼稚園、小學、中學官方名錄、${REPORT_COUNT} 份單校深度報告與 4 份公開數據研究；可搜中英文校名、地區或小一校網。`)}
        </p>
        <HomeSchoolSearch locale={locale}/>
        <nav className={styles.browse} aria-label={t("浏览学校名录")}>
          <span>{t("浏览名录")}</span>
          {directories.map(([label,href]) => <a key={href} href={localeHref(href,locale)}>{t(label)}</a>)}
        </nav>
        <nav className={styles.quickPicks} aria-label={t("熱門升學速查")}>
          <span className={styles.quickLabel}>{t("熱門速查")}</span>
          {quickPicks.map(([label, href]) => (
            <a
              key={href}
              href={localeHref(href, locale)}
              data-analytics-event="home_quick_pick_click"
            >
              {t(label)}
            </a>
          ))}
        </nav>
      </div>
      <div className={styles.campus} aria-hidden="true">
        <Image src="/home/hk-city-school-hero.jpg" alt="" fill priority sizes="(min-width: 860px) 38vw, (min-width: 580px) 70vw, 100vw"/>
      </div>
    </div>
    <nav className={styles.next} aria-label={t("选校与升学规划")}>
      <a href={localeHref("/shortlist",locale)}>{t("我的候选学校")} <span aria-hidden="true">↗</span></a>
      <a href="#featured-reports" data-analytics-event="report_opened_from_home">{t("看精选报告")} <span aria-hidden="true">↗</span></a>
      <a href={localeHref("/planning",locale)} data-analytics-event="planning_start">{t("开始升学规划")} <span aria-hidden="true">↗</span></a>
    </nav>
  </section>;
}

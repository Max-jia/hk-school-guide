import Image from "next/image";
import { L, localeHref, type Locale } from "@/lib/i18n";
import HomeSchoolSearch from "./HomeSchoolSearch";
import styles from "./school-finder.module.css";

const directories = [
  ["幼稚园", "/schools/kindergarten/directory"],
  ["小学", "/schools/primary/directory"],
  ["中学", "/schools/secondary/directory"],
  ["按地区", "/districts"],
] as const;

export default function PlanningHero({ locale = "tc" }: { locale?: Locale }) {
  const t = (text: string) => L(text, locale);
  return <section className={styles.hero} aria-labelledby="school-finder-title">
    <div className={styles.layout}>
      <div className={styles.finder}>
        <h1 id="school-finder-title">{t("查找香港学校")}</h1>
        <p className={styles.lead}>{t("可搜中英文校名、地区或小学校网。")}</p>
        <HomeSchoolSearch locale={locale}/>
        <nav className={styles.browse} aria-label={t("浏览学校名录")}>
          <span>{t("浏览名录")}</span>
          {directories.map(([label,href]) => <a key={href} href={localeHref(href,locale)}>{t(label)}</a>)}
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

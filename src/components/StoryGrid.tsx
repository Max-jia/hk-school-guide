
import blogMeta from "@/content/blog-meta.json";
import allocationHistory from "@/content/p1-allocation-history.json";
import styles from "./home/home-sections.module.css";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { REPORT_COUNT } from "@/lib/report-count";

type Story = {
  title: string;
  tease: string;
  href: string;
  filter: string;
  officialLink?: { href: string; label: string };
};

function allocationChoiceSummary(net: number): string {
  const row = allocationHistory.netResultsByYear["2025"].find((item) => item.net === net);
  if (!row) throw new Error(`Missing official 2025 allocation results for net ${net}`);
  const partB = row.homeNetTop3 + row.homeNet4to10 + row.homeNetBeyond10;
  const percent = ((row.homeNetTop3 / partB) * 100).toFixed(1);
  return `${net}网${row.homeNetTop3}/${partB}人（${percent}%）`;
}

const netComparisonTease = `2025年乙部获派前三：${allocationChoiceSummary(41)}，${allocationChoiceSummary(12)}。再按孩子能填的学校和接送安排比较。`;

const STORIES: Story[] = [
  {
    title: "寶山幼兒園",
    tease: "高班才转入宝山，怎样安排适应新校与小一面见？",
    href: "/reports/braemar-hill",
    filter: "报告",
  },
  {
    title: "拔萃女小學",
    tease: "报拔萃女小学，小一申请和中途插班分别要准备什么？",
    href: "/reports/dgjs",
    filter: "报告",
  },
  {
    title: "圣保禄学校（小学部）",
    tease: "女儿正在读圣保禄幼稚园，报小学部还要确认哪些手续？",
    href: "/reports/spcs",
    filter: "报告",
  },
  {
    title: "拔萃男书院附属小学",
    tease: "看重男拔的一条龙，升中衔接和高中课程选择分别怎样安排？",
    href: "/reports/dbs",
    filter: "报告",
  },
  {
    title: "玛利诺修院学校（小学部）",
    tease: "住41网或跨网怎样选玛利诺？读到小六，哪些学生可以争取中学部保留位？",
    href: "/reports/mcs",
    filter: "报告",
  },
  {
    title: "喇沙小学",
    tease: "41校网资助男校，直属喇沙书院。比较小一申请、课堂安排和升中条件。",
    href: "/reports/lsps",
    filter: "报告",
  },
  {
    title: "民生书院幼稚园",
    tease: "民小预留85%小一学额，还要不要报另一所小学？看清分母，再决定何时交表。",
    href: "/reports/munsang#chapter-8",
    filter: "报告",
  },
  {
    title: "2027/28 K1 放榜日历",
    tease: "9所幼稚园在哪里查结果？按学校查日期，再看获录、候补和暂未获学位各要怎么做。",
    href: "/blog/hk-k1-results-calendar-2027-28",
    filter: "热文",
  },
  {
    title: "学之园 K1 查榜入口",
    tease: "2026年12月15日上午9时开放，18日下午1时关闭。获录家庭另收通知，留位期限看注册信。",
    href: "/blog/learning-habitat-k1-results-2027-28",
    officialLink: { href: "https://www.learninghabitat.org/zh-hk/admission/online-application", label: "直接到学之园官网查榜" },
    filter: "热文",
  },
  {
    title: "深水埗40网，小学怎样选？",
    tease: "先看20所官津小学，再比较升中联系和另行报名的直资学校。",
    href: "/blog/net40-ranking",
    filter: "热文",
  },
  {
    title: "高才通子女插班全攻略",
    tease: "直资私立怎么选、申请时间表、语言门槛，一步步走完不踩坑。",
    href: "/blog/talent-scheme-school-guide",
    filter: "热文",
  },
  {
    title: "一条龙、直属、联系，到底差在哪",
    tease: "分别了解直升与保留学额的适用条件，再看孩子具有什么资格。",
    href: "/blog/through-train-guide",
    filter: "热文",
  },
  {
    title: "41 校网 vs 12 校网",
    tease: netComparisonTease,
    href: "/blog/school-net-41-vs-12",
    filter: "热文",
  },
];

const REPORTS = STORIES.filter((s) => s.filter === "报告");
const BLOGS = STORIES.filter((s) => s.filter === "热文");

export default function StoryGrid({ locale = "tc" }: { locale?: Locale }) {
  const t = (text: string) => L(text, locale);
  return <>
    <section className={styles.section} aria-labelledby="featured-reports">
      <div className={styles.heading}>
        <h2 id="featured-reports">{t("精选学校报告")}</h2>
        <a href={localeHref("/reports", locale)}>{t(`全部 ${REPORT_COUNT} 份报告`)} →</a>
      </div>
      <ul className={styles.reports}>
        {REPORTS.map(s => <li key={s.href}><a data-analytics-event="report_opened_from_home" href={localeHref(s.href, locale)}>
          <h3>{t(s.title)}</h3><p>{t(s.tease)}</p>
        </a></li>)}
      </ul>
    </section>
    <section className={styles.section} aria-labelledby="featured-reading">
      <div className={styles.heading}>
        <h2 id="featured-reading">{t("家长常读文章")}</h2>
        <a href={localeHref("/blog", locale)}>{t(`全部 ${blogMeta.length} 篇文章`)} →</a>
      </div>
      <ul className={styles.reading}>{BLOGS.map(s => <li key={s.href} className={s.officialLink ? styles.withOfficialLink : undefined}>
        <a href={localeHref(s.href, locale)}><h3>{t(s.title)}</h3><p>{t(s.tease)}</p></a>
        {s.officialLink && <a className={styles.officialLink} href={s.officialLink.href}>{t(s.officialLink.label)} ↗</a>}
      </li>)}</ul>
      <nav className={styles.routes} aria-label={t("高中课程路线")}>
        <strong>{t("了解高中课程")}</strong>
        {["DSE", "IB", "A-Level"].map(label => <a key={label} href={localeHref(`/planning?stage=secondary&route=${label.toLowerCase()}`, locale)}>{label} →</a>)}
      </nav>
    </section>
  </>;
}

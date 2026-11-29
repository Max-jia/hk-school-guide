import { L, localeHref, type Locale } from "@/lib/i18n";
import styles from "./home-sections.module.css";

const tools = [
  ["幼稚園報名與面試", "查看面試當天的流程和準備清單。", "/blog/kg-interview-day-checklist"],
  ["小一派位", "查自行分配計分，再用模擬器試排統一派位志願。", "/planning?stage=primary-one"],
  ["中學選校與升學路線", "比較 DSE、IB、A-Level 和學校開辦的課程。", "/planning?stage=secondary"],
] as const;

export default function FeaturedTools({ locale = "tc" }: { locale?: Locale }) {
  return <section className={styles.section} aria-labelledby="featured-tools-title">
    <div className={styles.heading}>
      <h2 id="featured-tools-title">{L("选校工具", locale)}</h2>
      <a href={localeHref("/tools", locale)}>{L("全部工具", locale)} →</a>
    </div>
    <ul className={styles.tools}>
      {tools.map(([title, detail, href]) => <li key={href}>
        <a href={localeHref(href, locale)} data-analytics-event="tool_opened_from_home">
          <strong>{L(title, locale)}</strong><span>{L(detail, locale)}</span>
        </a>
      </li>)}
    </ul>
  </section>;
}

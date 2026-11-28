import { L, localeHref, type Locale } from "@/lib/i18n";
import styles from "./home-sections.module.css";

const tools = [
  ["比较心仪学校", "把学费、教学语言和升学衔接放在一起看。", "/compare"],
  ["小一自行分配", "按孩子的计分、性别和校网筛选学校。", "/tools/p1-discretionary"],
  ["小一统一派位", "试排甲部、乙部志愿，再调整学校次序。", "/tools/p1-simulator"],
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

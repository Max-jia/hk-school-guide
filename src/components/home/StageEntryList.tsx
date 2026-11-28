import styles from "./school-finder.module.css";
import { L, localeHref, type Locale } from "@/lib/i18n";

const ENTRIES = [
  { stage: "幼稚園择校", question: "學費、教學語言與升小安排", action: "开始阶段规划", href: "/planning?stage=kindergarten" },
  { stage: "小一自行分配", question: "校網、性別、學額和歷年派位結果", action: "看看自行分配", href: "/tools/p1-discretionary" },
  { stage: "小一統一派位", question: "甲部、乙部、志願次序和滑檔風險", action: "打开统一派位模拟器", href: "/tools/p1-simulator" },
  { stage: "小學階段", question: "比較學校，留下心儀選擇，準備升中", action: "比较学校", href: "/compare" },
  { stage: "中學路線", question: "先把 DSE、IB、A-Level 的分別看清楚", action: "先看路线", href: "/planning?stage=secondary" },
] as const;

export default function StageEntryList({ locale = "tc" }: { locale?: Locale }) {
  return (
    <section className={styles.stageSection} aria-labelledby="stage-entry-title">
      <h2 id="stage-entry-title">{L("按入学阶段准备", locale)}</h2>
      <ul className={styles.stageGrid}>
        {ENTRIES.map(entry => (
          <li key={entry.href}>
            <a href={localeHref(entry.href, locale)}>
              <strong>{L(entry.stage, locale)}</strong>
              <span>{L(entry.question, locale)}</span>
              <small>{L(entry.action, locale)} →</small>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

import { L, localeHref, type Locale } from "@/lib/i18n";
import styles from "./home-sections.module.css";

const datasets = [
  [
    "全港 439 校中學語言與升學透明度",
    "2027/28 擬開科目中，227 校把數學列在英文欄；僅 82 校公開學士實際入讀人數或比例，26 校尚待補證（附 CSV / PDF）。",
    "/lists/secondary-emi-dse-2026",
  ],
  [
    "香港幼稚園停辦與 18 區學位空缺",
    "2026 年 11 月 3 日，708 筆校舍紀錄有 550 筆列出 K1 空缺，附十年 K1 入學人口變化。",
    "/lists/kg-closures-vacancies",
  ],
  [
    "93 所直資及私立小學五年學費變化",
    "逐校核對教育局收費證明書與加幅，分開呈現直資與私立六年預算差。",
    "/lists/primary-fee-changes",
  ],
  [
    "36 個小一校網統一派位乙部兩年實錄",
    "2024–2025 逐網首三志願與第十一志願後獲派比例（附各網官方年報對照）。",
    "/lists/p1-allocation-2025",
  ],
] as const;

const tools = [
  [
    "地址／屋苑查校網地圖",
    "輸入街道門牌或屋苑，即時連接政府地址座標對應 36 個小一校網界線。",
    "/tools/school-net-map",
  ],
  [
    "2027/28 中一自行分配配對器",
    "一次篩選 439 所中學，並排核對面試日期會否撞期、授課語言與 DSE 實證。",
    "/tools/s1-discretionary-matcher",
  ],
  [
    "一條龍／直屬／聯繫升中圖譜",
    "覆蓋 135 所具正式升中銜接小學與 209 條對應中學紀錄，按語言及出路逆推。",
    "/tools/primary-to-secondary-pathways",
  ],
  [
    "15 年升學（K1–S6）真實學費總帳",
    "結合 716 間幼園、93 所小一及 56 所直資中學官方學費證明試算家庭現金流。",
    "/tools/hk-education-cost-calculator",
  ],
  [
    "2026/27 國際學校學費與債券對比器",
    "覆蓋 52 所國際及英基學校、143 項年級收費，按 IB／A-Level／AP 並排對比。",
    "/tools/international-school-fees",
  ],
  [
    "2027 HKDSE 與 JUPAS 八大計分器",
    "官方核驗 8.5 星級加分制與 7 分制換算，即時檢核 332A 門檻並匯出放榜日程。",
    "/tools/dse-jupas-calculator",
  ],
  [
    "小一統一派位志願結構模擬器",
    "填表前推演甲乙部志願風險與保底結構，一鍵檢查有否重複或無效志願。",
    "/tools/p1-simulator",
  ],
  [
    "2027/28 入學報名與放榜日曆",
    "按學段篩選 PN、K1、小一、中一與插班截止日期，一鍵匯出 .ics 行事曆。",
    "/tools/admissions-calendar-2027",
  ],
] as const;

export default function FeaturedTools({ locale = "tc" }: { locale?: Locale }) {
  return (
    <>
      <section className={styles.section} aria-labelledby="featured-datasets-title">
        <div className={styles.heading}>
          <h2 id="featured-datasets-title">{L("年度公開數據研究", locale)}</h2>
          <a href={localeHref("/lists", locale)}>{L("全部數據與名單", locale)} →</a>
        </div>
        <ul className={styles.datasets}>
          {datasets.map(([title, detail, href]) => (
            <li key={href}>
              <a href={localeHref(href, locale)} data-analytics-event="dataset_opened_from_home">
                <strong>{L(title, locale)}</strong>
                <span>{L(detail, locale)}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="featured-tools-title">
        <div className={styles.heading}>
          <h2 id="featured-tools-title">{L("核心選校與計算工具", locale)}</h2>
          <a href={localeHref("/tools", locale)}>{L("全部工具", locale)} →</a>
        </div>
        <ul className={styles.tools}>
          {tools.map(([title, detail, href]) => (
            <li key={href}>
              <a href={localeHref(href, locale)} data-analytics-event="tool_opened_from_home">
                <strong>{L(title, locale)}</strong>
                <span>{L(detail, locale)}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

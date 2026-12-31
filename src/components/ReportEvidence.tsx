import { EvidenceBlock } from "@/components/schools/SchoolEvidence";
import type { Locale } from "@/lib/i18n";
import type { Evidence } from "@/lib/school-evidence";

// Keep these short answers tied to a specific institution, stage and document.
// Fees for a kindergarten and a primary school may be on the same certificate.
const edb = "https://applications.edb.gov.hk/schoolsearch/schoolfee/";
const answers: Record<string, Evidence> = {
  rcps: {
    title: "高主教小學有多少人獲派高主教書院？",
    lines: ["高主教書院小學部在 2024/26 派位周期有 79 名小六生獲派高主教書院。校方這頁沒有列出全屆小六人數，不能把 79 人寫成 79%，也不能推算下一屆的升中機會。"],
    links: [["校方升中派位結果", "https://rcps.raimondi.edu.hk/wordpress/achievement/secondary-school-places-allocation/"]],
  },
  canaan: {
    title: "迦南九龍塘兩個校舍，候補情況一樣嗎？",
    lines: ["教育局 2026 年 11 月 3 日空缺表顯示，迦南幼稚園（九龍塘，531910-0001）當日 K1 正處理候補，K2、K3 有空缺。這一行不適用於窩打老道校舍（565130）。",
      "即年插班看 2026/27 學年，明年入學選 2027/28 新生申請。交表前再確認校舍和班別。"],
    links: [["九龍塘校舍及教育局原表", "/schools/kindergarten/canaan-klt#school-evidence"],["窩打老道校舍", "/schools/kindergarten/canaan-30"],["迦南申請入口","https://www.cannan.edu.hk/admission"]],
  },
  tlps: {
    title: "大坑真光一張收費證明書，怎樣找小一學費？",
    lines: ["香港真光中學附屬小學暨幼稚園的收費證明書列出不同學段。2026/27 小一每期 6,500 港元，分 10 期，全年 65,000 港元。幼稚園的收費另列。"],
    links: [["教育局收費證明書", edb+"132047.pdf"],["比較歷年小一學費", "/lists/primary-fee-changes#fee-132047"]],
  },
  mcs: {
    title: "瑪利諾修院學校（小學部）免學費，為何還要交 6,000 元？",
    lines: ["瑪利諾修院學校（小學部）是 41 校網的資助女校。教育局收費證明書自 2017 年 9 月 1 日生效，把小一每期 600 港元列為堂費（Tong Fai），分 10 期，全年 6,000 港元。學費和堂費要分開看。"],
    links: [["教育局收費證明書", edb+"512826.pdf"],["41 校網名冊","https://www.edb.gov.hk/attachment/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/school-lists/Net41.pdf"],["41 網乙部往績","/lists/p1-allocation-2025#net-41"]],
  },
  tt: {
    title: "崇真幼稚園的兩個學費數字差在哪裏？",
    lines: ["崇真小學暨幼稚園的幼稚園部，2026/27 英普部全年學費為 53,900 港元。中英文部合資格學生扣減政府資助後全年為 4,280 港元。兩個數字分屬不同課程，後者還有資助資格條件。"],
    links: [["教育局分部收費證明書",edb+"514659.pdf"],["校方小一申請辦法","https://www.ttpskg.edu.hk/primary-school/tc/content.php?wid=59"]],
  },
};

export default function ReportEvidence({slug, locale, hasSources}: {slug: string; locale: Locale; hasSources: boolean}) {
  const entry = answers[slug];
  return <>
    {entry && <EvidenceBlock id="report-evidence" entry={entry} locale={locale}/>}
    {hasSources && <a href="#report-source-title" className="report-screen-only inline-flex min-h-10 items-center text-sm font-semibold underline underline-offset-4">{locale === "tc" ? "查閱本校資料來源及核對日期" : "查阅本校资料来源及核对日期"} ↓</a>}
  </>;
}

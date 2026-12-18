import data from "@/content/secondary-emi-dse-2026.json";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import {
  breadcrumbJsonLd,
  datasetJsonLd,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";
import ParentFaq, { type ParentQuestion } from "@/components/ParentFaq";
import SecondaryEmiDseTable, {
  type DistrictTransparencyRow,
  type SecondaryEmiDseLabels,
  type SecondaryTransparencyRow,
} from "@/components/SecondaryEmiDseTable";

export const secondaryEmiDseIntro = {
  title: "香港 18 區中學授課語言與升學資料透明度報告｜439 校實況",
  intro:
    "逐校核對《中學概覽 2025/2026》及各校公開年報顯示：全港 439 所官津、直資及按位津貼中學合共開辦 1,733 班中一，51.7%（227 校）以英文授課數學；僅 82 校（18.7%）公開「學士實際入讀人數或比例」，98 校僅列取錄意向，另有 26 校尚待補證。",
};

const link = "underline underline-offset-4 decoration-[var(--p-purple)]";
const n = (v: number) => v.toLocaleString("en-US");

export default function SecondaryEmiDseReport({ locale }: { locale: Locale }) {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const assetBase = "/data/secondary-emi-dse-2026-" + locale;
  const { meta, summary, districts, schools } = data;

  const districtRows: DistrictTransparencyRow[] = districts.map((d) => ({
    slug: d.slug,
    zh: d.zh,
    zhLabel: t(d.zh),
    total: d.total,
    s1Classes: d.s1Classes,
    dssCount: d.dssCount,
    govCount: d.govCount,
    aidedCount: d.aidedCount,
    emiMath: d.emiMath,
    emiMathPct: d.emiMathPct,
    mixMath: d.mixMath,
    cmiMath: d.cmiMath,
    emiOrMixPct: d.emiOrMixPct,
    hasExam: d.hasExam,
    degreeEnrolled: d.degreeEnrolled,
    degreeEnrolledPct: d.degreeEnrolledPct,
    pending: d.pending,
    districtArticleSlug: d.districtArticleSlug,
  }));

  const schoolRows: SecondaryTransparencyRow[] = schools.map((s) => {
    const moiTier = s.moiTier as "emi" | "mix" | "cmi";
    const moiRaw =
      moiTier === "emi"
        ? "全英數學"
        : moiTier === "mix"
          ? "按班組英數"
          : "中文數學";
    const dpText = s.dp || "接受自行分配申請";
    const scName = L(s.name, "sc");
    const scDist = L(s.districtZh, "sc");
    return {
      id: s.id,
      nameTc: s.name,
      nameLabel: t(s.name),
      searchKey: `${s.name}|${scName}|${s.districtZh}|${scDist}|${s.slug}`.toLowerCase(),
      slug: s.slug,
      districtSlug: s.districtSlug,
      districtLabel: t(s.districtZh),
      kindRaw: s.kind,
      kindLabel: t(s.kind),
      sexLabel: t(s.sex),
      classes: s.classes,
      moiTier,
      moiLabel: t(moiRaw),
      enSubjectsLabel: t(s.enSubjects),
      mixNoteLabel: t(s.mixNote),
      isDpParticipating: s.dp !== "不接受自行分配申請",
      dpLabel: t(dpText),
      centralLabel: t(s.central),
      outcomeScopeRaw: s.outcomeScope,
      outcomeScopeLabel: t(s.outcomeScope),
      cohortLabel: t(s.cohort),
      reportSlug: s.reportSlug,
      primaryRefUrl: s.primaryRefUrl,
      primaryRefLabel: t(s.primaryRefLabel || "公開資料"),
      resultSummaryLabel: t(s.resultSummary),
    };
  });

  const labels: SecondaryEmiDseLabels = {
    districtsHeading: t("全港 18 區中學授課語言與升學透明度對照"),
    districtsSub: t(
      "按《中學概覽 2025/2026》統計 439 所中學與 1,733 班中一；點選任意分區可聯動篩選下方逐校明細。",
    ),
    sortLabel: t("排序："),
    sortEmi: t("按全英數學佔比"),
    sortTotal: t("按中學總數"),
    sortDegree: t("按學士實證校數"),
    sortClasses: t("按中一總班數"),
    colDistrict: t("分區"),
    colSchoolsClasses: t("校數 / 中一班"),
    colDss: t("直資"),
    colEmiMath: t("全英數學佔比"),
    colMixMath: t("按班組英數"),
    colDegreeEnrolled: t("學士實際入讀"),
    colPending: t("待補證"),
    filterDistrictBtn: t("篩選此區"),
    guideLinkText: t("分區攻略"),
    classesUnit: t("班"),
    schoolsUnit: t("校"),
    schoolsHeading: t("439 所中學授課語言與升學口徑逐校查核"),
    searchPlaceholder: t("輸入中學校名（繁／簡）或地區…"),
    allDistricts: t("全港 18 區 (439)"),
    allKinds: t("全部資助類別"),
    kindOptions: [
      { value: "資助", label: t(`資助 (${summary.kinds.aided})`) },
      { value: "直資", label: t(`直資 (${summary.kinds.dss})`) },
      { value: "官立", label: t(`官立 (${summary.kinds.gov})`) },
      { value: "按位津貼", label: t(`按位津貼 (${summary.kinds.caput})`) },
    ],
    allMoi: t("全部數學授課語言"),
    moiOptions: [
      { value: "emi", label: t(`全英數學 (${summary.emiMath})`) },
      { value: "mix", label: t(`按班組英數 (${summary.mixMath})`) },
      { value: "cmi", label: t(`中文數學 (${summary.cmiMath})`) },
    ],
    allScopes: t("全部口徑"),
    scopeFilterOptions: [
      { value: "all", label: t(`全部 (${summary.totalSchools})`) },
      {
        value: "degree-only",
        label: t(`學士實際入讀 (${summary.degreeEnrolled})`),
      },
      { value: "has-exam", label: t(`已備公開紀錄 (${summary.hasExam})`) },
      { value: "pending-only", label: t(`尚待補證 (${summary.pending})`) },
    ],
    onlyDpLabel: t(`只看接受自行分配 (${summary.dpParticipating})`),
    resetBtn: t("重設條件"),
    showingPrefix: t("顯示"),
    showingMid: t("/"),
    showingSuffix: t("所中學"),
    emptyState: t("沒有符合條件的中學，請放寬地區、類別或口徑篩選。"),
    reportBadge: t("深度評核報告 →"),
    officialSourceBadge: t("校方官方出處"),
    matcherLinkText: t("中一自行配對對照"),
    enSubjectsPrefix: t("英文授課："),
    mixNotePrefix: t("按班組教學："),
    cohortPrefix: t("屆別："),
    clearDistrictFilter: t("清除分區"),
  };

  const faqItems: ParentQuestion[] = [
    {
      question: "為甚麼報告將「取錄或升學意向」與「學士實際入讀比例」分開統計？",
      answer:
        `同一份年報或新聞稿中，「聯招或大學取錄（Offers）」、「升學意向」往往包含重複計算、有條件取錄或副學位課程，無法直接等同最終實際入讀本地或海外學士課程的人數佔全屆考生比例。目前全港 ${summary.totalSchools} 校中，僅 ${summary.degreeEnrolled} 校（${summary.degreeEnrolledPct}%）明確列出學士實際入讀人數或比例。`,
    },
    {
      question: "如何判斷一所中學屬於「全英數學」還是「按班組英數」？",
      answer:
        "我們逐校檢查《中學概覽 2025/2026》兩欄資料：若「數學」出現在「以英文為教學語言」欄，歸類為全英數學（227 校）；若數學只在「按班別／組別訂定教學語言」出現，則歸為按班組英數（113 校），並保留原文備註供家長核實分班條件。",
    },
    {
      question: "為甚麼不直接在表內標示「Band 1 / Band 2 / Band 3」？",
      answer:
        "教育局從未公開任何官方學校 Banding 排名；坊間流傳的 Band 標籤屬於估算。本專題堅持以可複驗的官方中一班數、逐科授課語言及附帶出處和分母口徑的公開試紀錄替代民間標籤，並配對「2027/28 中一自行分配配對器」讓家長按真憑實據比較。",
    },
  ];

  const maxScope = Math.max(...summary.scopeBreakdown.map((x) => x.count));

  return (
    <div className="space-y-9">
      {/* 頂部導覽與 5 份下載入口 */}
      <nav className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
        <a
          className="rounded-lg bg-[#503683] px-4 py-3 font-semibold text-white"
          href="#schools"
        >
          {t("查439校明細")} ↓
        </a>
        <a className={link} href="#districts">
          {t("18區對照")}
        </a>
        <a className={link} href="#scopes">
          {t("七類實證口徑")}
        </a>
        <a className={link} href="#method">
          {t("核對方法與局限")}
        </a>
        <a
          className={link}
          href={`/data/secondary-emi-dse-2026-districts-${locale}.csv`}
          download
        >
          {t("18區匯總 CSV")}
        </a>
        <a
          className={link}
          href={`/data/secondary-emi-dse-2026-schools-${locale}.csv`}
          download
        >
          {t("439校明細 CSV")}
        </a>
        <a className={link} href={assetBase + ".pdf"}>
          {t("一頁報告 PDF")}
        </a>
        <a className={link} href={assetBase + ".png"}>
          {t("分享圖")}
        </a>
        <a className={link} href={assetBase + "-press.md"} download>
          {t("媒體資料（Markdown）")}
        </a>
      </nav>

      {/* GEO 首屏直接結論卡 */}
      <aside
        aria-label={t("研究核心結論")}
        className="rounded-xl border-l-4 border-[var(--p-purple)] bg-purple-50/60 p-4 text-sm leading-relaxed text-[var(--p-fg)]"
      >
        <p className="m-0">
          <strong>{t("研究核心結論（2026/27 核驗）：")}</strong>
          {t(
            `全港 ${summary.totalSchools} 所中學開辦 ${n(summary.totalS1Classes)} 班中一，當中 ${summary.emiMath} 校（${summary.emiMathPct}%）全級英文教數學；僅 ${summary.degreeEnrolled} 校（${summary.degreeEnrolledPct}%）在官方年報明確公開學士實際入讀比例，另有 ${summary.pending} 校（${summary.pendingPct}%）尚待補證。`,
          )}
        </p>
      </aside>

      {/* 4 格核心指標 */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 tabular-nums">
        <div className="rounded-2xl border border-stone-300 bg-white p-4">
          <p className="text-xs text-[var(--p-secondary)]">{t("全港納統中學")}</p>
          <p className="mt-1 font-serif text-2xl font-bold">{summary.totalSchools} {t("校")}</p>
          <p className="mt-1 text-xs text-[var(--p-secondary)]">
            {t("共開辦")} {n(summary.totalS1Classes)} {t("班中一")}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-300 bg-white p-4">
          <p className="text-xs text-[var(--p-secondary)]">{t("全級英文授課數學")}</p>
          <p className="mt-1 font-serif text-2xl font-bold text-[var(--p-purple)]">
            {summary.emiMathPct}%
          </p>
          <p className="mt-1 text-xs text-[var(--p-secondary)]">
            {summary.emiMath} {t("校全英")} ＋ {summary.mixMath} {t("校按班組")}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-300 bg-white p-4">
          <p className="text-xs text-[var(--p-secondary)]">{t("學士實際入讀實證")}</p>
          <p className="mt-1 font-serif text-2xl font-bold">
            {summary.degreeEnrolled} {t("校")}
          </p>
          <p className="mt-1 text-xs text-[var(--p-secondary)]">
            {t("僅佔")} {summary.degreeEnrolledPct}%（{t("尚待補證")} {summary.pending} {t("校")}）
          </p>
        </div>
        <div className="rounded-2xl border border-stone-300 bg-white p-4">
          <p className="text-xs text-[var(--p-secondary)]">{t("直資中學區域分佈")}</p>
          <p className="mt-1 font-serif text-2xl font-bold">{summary.kinds.dss} {t("所")}</p>
          <p className="mt-1 text-xs text-[var(--p-secondary)]">
            {t(summary.districtsWithZeroDss.join("、"))} {t("為 0 所")}
          </p>
        </div>
      </section>

      {/* 七類公開升學口徑分佈 */}
      <section
        id="scopes"
        className="scroll-mt-24 rounded-2xl border border-stone-300 bg-white p-5 sm:p-6"
      >
        <h2 className="font-serif text-xl font-bold">
          {t("全港 439 所中學公開試與升學資料的七類口徑分佈")}
        </h2>
        <p className="mt-1.5 text-sm text-[var(--p-secondary)]">
          {t(
            `雖然 ${summary.hasExam} 校（${summary.hasExamPct}%）備有公開試或升學紀錄，但各校披露口徑差異極大——切忌將「取錄或升學意向」直接當作「學士實際入讀比例」。`,
          )}
        </p>
        <div className="mt-4 space-y-2.5 text-sm tabular-nums">
          {summary.scopeBreakdown.map((item) => {
            const widthPct = Math.round((item.count / maxScope) * 100);
            const highlight = item.scope === "學士入讀人數或比例";
            return (
              <div key={item.scope} className="grid items-center gap-2 sm:grid-cols-12">
                <div className="font-semibold sm:col-span-4">{t(item.scope)}</div>
                <div className="sm:col-span-6">
                  <div className="h-3 w-full overflow-hidden rounded bg-stone-100">
                    <div
                      className={`h-full rounded ${
                        highlight ? "bg-[var(--p-purple)]" : "bg-stone-500"
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
                <div className="text-xs font-semibold text-[var(--p-secondary)] sm:col-span-2 sm:text-right">
                  {item.count} {t("校")} ({item.pct}%)
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 雙向工具導流 */}
      <section className="rounded-2xl border-2 border-[var(--p-fg)] bg-[var(--p-card)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold">
              {t("已縮小範圍？直接進入互動配對器並排檢查兩校自行資格與 2027 面試會否撞期")}
            </p>
            <p className="mt-1 text-xs text-[var(--p-secondary)]">
              {t("涵蓋全港 439 所中學，同步標出 40 所熱門中學 2027 年自行分配面試日期及指南。")}
            </p>
          </div>
          <a
            href={localeHref("/tools/s1-discretionary-matcher", locale)}
            className="shrink-0 rounded-xl bg-[var(--p-fg)] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          >
            {t("前往中一自行與 DSE 配對器 →")}
          </a>
        </div>
      </section>

      {/* 18 區對照 ＋ 439 校篩選明細 */}
      <SecondaryEmiDseTable
        districts={districtRows}
        initialSchools={schoolRows.slice(0, 24)}
        totalSchools={schoolRows.length}
        schoolsDataUrl={`/directory-data/secondary-emi-dse-schools-${locale}.json`}
        locale={locale}
        labels={labels}
      />

      {/* 核對方法與口徑局限 */}
      <section id="method" className="scroll-mt-24 rounded-2xl border border-stone-300 bg-stone-50/70 p-5 text-sm">
        <h2 className="font-serif text-xl font-bold">{t("核對方法與數據口徑局限")}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-[var(--p-secondary)]">
          {meta.limitations.map((line, i) => (
            <li key={i}>{t(line)}</li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-4 text-xs">
          {meta.sources.map((src) => (
            <a
              key={src.url}
              href={src.url}
              className={link}
            >
              {t(src.label)} ↗
            </a>
          ))}
        </div>
      </section>

      <ParentFaq
        locale={locale}
        path="/lists/secondary-emi-dse-2026"
        items={faqItems}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            jsonLdGraph(locale, [
              webPageJsonLd({
                path: "/lists/secondary-emi-dse-2026",
                title: secondaryEmiDseIntro.title,
                description: secondaryEmiDseIntro.intro,
                locale,
                type: "CollectionPage",
                mainEntity: {
                  "@id": `${SITE_URL}${localeHref("/lists/secondary-emi-dse-2026", locale)}#dataset`,
                },
              }),
              breadcrumbJsonLd(
                "/lists/secondary-emi-dse-2026",
                [
                  { name: "選校名單", path: "/lists" },
                  { name: "439校中學授課語言與升學透明度", path: "/lists/secondary-emi-dse-2026" },
                ],
                locale,
              ),
              datasetJsonLd({
                path: "/lists/secondary-emi-dse-2026",
                name: secondaryEmiDseIntro.title,
                description: secondaryEmiDseIntro.intro,
                locale,
                dateModified: meta.verifiedOn,
                temporalCoverage: "2025/2026–2026/2027",
                variableMeasured: [
                  "中一班數",
                  "全級英文授課數學比例",
                  "公開試與升學資料七類口徑分佈",
                  "學士實際入讀比例",
                ],
                distributions: [
                  {
                    name: "18 區中學語言與升學透明度匯總表 (CSV)",
                    contentUrl: `/data/secondary-emi-dse-2026-districts-${locale}.csv`,
                    encodingFormat: "text/csv",
                  },
                  {
                    name: "全港 439 校明細表 (CSV)",
                    contentUrl: `/data/secondary-emi-dse-2026-schools-${locale}.csv`,
                    encodingFormat: "text/csv",
                  },
                  {
                    name: "一頁數據圖表摘要 (PDF)",
                    contentUrl: `${assetBase}.pdf`,
                    encodingFormat: "application/pdf",
                  },
                  {
                    name: "分享資訊圖 (PNG)",
                    contentUrl: `${assetBase}.png`,
                    encodingFormat: "image/png",
                  },
                  {
                    name: "數據摘要與引用口徑說明 (Markdown)",
                    contentUrl: `${assetBase}-press.md`,
                    encodingFormat: "text/markdown",
                  },
                ],
              }),
            ]),
          ),
        }}
      />
    </div>
  );
}

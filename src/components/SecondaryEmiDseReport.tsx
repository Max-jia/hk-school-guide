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
  title: "香港 18 區中學授課語言與升學資料透明度報告｜439 校及 2027/28 初中擬開科目",
  intro:
    "《中學概覽》2026/27 版共 439 校。2027/28 初中擬開科目中，227 校在英文授課欄列出數學，另 113 校只在班組或校本欄列出。比較九龍城、灣仔、中西區和深水埗的分班。82 校披露學士實際入讀人數或比例，26 校待補證。",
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
        ? "英文欄列數學"
        : moiTier === "mix"
          ? "僅班組欄列數學"
          : "兩欄未列數學";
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
      "439 校中有 437 校填報 2026/27 中一班數，共 1,733 班。數學按 2027/28 擬開科目統計；點選任意分區可聯動篩選下方逐校明細。",
    ),
    sortLabel: t("排序："),
    sortEmi: t("按英文欄列數學佔比"),
    sortTotal: t("按中學總數"),
    sortDegree: t("按學士實證校數"),
    sortClasses: t("按中一總班數"),
    colDistrict: t("分區"),
    colSchoolsClasses: t("校數 / 中一班"),
    colDss: t("直資"),
    colEmiMath: t("英文欄列數學佔比"),
    colMixMath: t("僅班組欄列數學"),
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
      { value: "emi", label: t(`英文欄列數學 (${summary.emiMath})`) },
      { value: "mix", label: t(`僅班組欄列數學 (${summary.mixMath})`) },
      { value: "cmi", label: t(`兩欄未列數學 (${summary.cmiMath})`) },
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

  const focus = districts.filter(d => ["kowloon-city","wan-chai","central-western","sham-shui-po"].includes(d.slug));
  const faqItems: ParentQuestion[] = [
    {
      question: "2027/28九龍城有多少所中學在初中英文欄列出數學？",
      answer: "按校址統計，九龍城35校中有21校在英文欄列數學。另10校只在班組或校本欄列數學，4校兩欄均未列。聖公會蔡功譜中學的英文欄只寫中一及中二，不能推斷全校三個年級都用英文。",
    },
    {
      question: "比較灣仔和中西區，怎樣避免把同一所學校計兩次？",
      answer: "2027/28初中擬開科目中，灣仔16校有10校在英文欄列數學，另5校只列班組或校本欄。香港鄧鏡波書院兩欄都有，只計入英文欄。中西區11校有9校列英文欄，2校只列班組或校本欄。",
    },
    {
      question: "為甚麼報告將「取錄或升學意向」與「學士實際入讀人數或比例」分開統計？",
      answer:
        `同一名學生可以收到多份取錄通知，最後只入讀一個課程。港學薈查閱的 ${summary.totalSchools} 所中學中，有 ${summary.degreeEnrolled} 所（${summary.degreeEnrolledPct}%）列出學士實際入讀人數或比例。各校分母可能是全屆學生，也可能限於升學者。`,
    },
    {
      question: "227 校在英文欄列出數學，是否中一至中三所有班別都用英文？",
      answer:
        "2027/28 初中擬開科目表裏，227 校在英文欄列出數學，其中 12 校的班組欄也提到數學。先計英文欄，再計只在班組欄提及的 113 校，餘下 99 校兩欄都沒列。這個分類不能推斷每一級、每一班的授課語言。",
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
          <strong>{t("中一班數和擬開科目分屬兩個學年。")}</strong>
          {t(
            `《中學概覽》2026/27 版的 ${summary.totalSchools} 所學校有 437 所填報中一班數，合共 ${n(summary.totalS1Classes)} 班。2027/28 擬開科目中，${summary.emiMath} 校（${summary.emiMathPct}%）把初中數學列為英文授課科目。另查各校升學資料，${summary.degreeEnrolled} 校（${summary.degreeEnrolledPct}%）公開學士實際入讀人數或比例，${summary.pending} 校仍待補證。披露率不能當作學生入讀大學的比例。`,
          )}
        </p>
      </aside>

      <section id="math-plans" className="scroll-mt-24 space-y-3 text-sm leading-7">
        <h2 className="font-serif text-xl font-bold">{t("英文欄列了數學，孩子入讀的班別也用英文嗎？")}</h2>
        <p>{t("未必。皇仁舊生會中學在 2027/28 擬開科目中把中一、中二數學列在英文欄，中三數學另列班組欄。只看校名和「英數」兩個字，會漏掉年級限制。")}</p>
        <p>{t("把 2026/27 開設科目與 2027/28 擬開科目逐行比較，有 5 校的數學分類不同。葵涌循道中學、仁濟醫院林百欣中學、青松侯寶垣中學和香海正覺蓮社佛教梁植偉中學在新一學年的班組欄增列數學。聖公會聖西門呂明才中學原列中三數學，新一學年該欄未列。")}</p>
        <p>{t("家長要問兩件事。孩子入讀那一級有幾班用英文教數學？升班時會否重新分組？")} <a className={link} href={meta.sources[1].url}>{t("查政府存檔原表（ZIP）")}</a></p>
        <p>{t("例如深水埗25校中，惠僑、張明添、莫慶堯只在班組欄列出數學。選校前可先查分班依據，再問課本和試卷用甚麼語言。")}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <a className={link} href={localeHref("/blog/secondary-language-guide#math-by-grade", locale)}>{t("對照皇仁舊生會中學兩個學年")}</a>
          <a className={link} href={localeHref("/blog/sham-shui-po-secondary-dse-english-medium#math-groups", locale)}>{t("看深水埗三校的分班說明")}</a>
        </div>
      </section>

      <section id="math-districts" className="scroll-mt-24 space-y-3">
        <h2 className="font-serif text-2xl font-bold">{t("孩子想讀英文數學，這四區怎樣查？")}</h2>
        <p>{t("九龍城35校中，21校在2027/28初中英文授課欄列出數學。這21校包括聖公會蔡功譜中學，該校只在英文欄列中一及中二數學。想一路讀到中三，還要查適用年級和班別。")}</p>
        <table className="w-full text-left text-sm tabular-nums">
          <caption className="pb-2 text-left">{t("《中學概覽》2027/28初中擬開科目，按校址計，每校只計一次")}</caption>
          <thead><tr>{["地區","總校數","英文欄列數學","僅班組或校本欄","兩欄未列"].map(x =>
            <th scope="col" key={x} className="max-w-24 py-2 pr-1">{t(x)}</th>)}</tr></thead>
          <tbody>{focus.map(d => (
            <tr className="border-t border-stone-200" key={d.slug}>
              <th scope="row" className="py-3 pr-2 whitespace-nowrap">
                <a className={link} href={localeHref("/blog/" + d.districtArticleSlug + "#math-groups",locale)}>{t(d.zh)}</a>
              </th>
              <td>{d.total}</td><td>{d.emiMath}</td><td>{d.mixMath}</td><td>{d.cmiMath}</td>
            </tr>
          ))}</tbody>
        </table>
        <p>{t("灣仔的班組或校本欄有6校提到數學。其中香港鄧鏡波書院把中一、中二數學放在英文欄，中三放在班組欄。它已算入英文欄的10校，所以另計5校。中西區兩欄沒有重複。")}</p>
        <p className="text-sm">{t("點地區看學校例子。這些數字不能用來估算英文班的學位數目。")} <a className={link} href={meta.sources[1].url}>{t("查原表（ZIP）")}</a></p>
      </section>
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
          <p className="text-xs text-[var(--p-secondary)]">{t("英文欄列數學")}</p>
          <p className="mt-1 font-serif text-2xl font-bold text-[var(--p-purple)]">
            {summary.emiMathPct}%
          </p>
          <p className="mt-1 text-xs text-[var(--p-secondary)]">
            {summary.emiMath} {t("校列英文欄")} ＋ {summary.mixMath} {t("校僅列班組欄")}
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
            `雖然 ${summary.hasExam} 校（${summary.hasExamPct}%）備有公開試或升學紀錄，但各校披露口徑差異極大——切忌將「取錄或升學意向」直接當作「學士實際入讀人數或比例」。`,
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
                dateModified: "2027-01-01",
                temporalCoverage: "2024-09/2028-08",
                variableMeasured: [
                  "中一班數",
                  "英文欄列數學比例",
                  "公開試與升學資料七類口徑分佈",
                  "披露學士實際入讀人數或比例的學校佔比",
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

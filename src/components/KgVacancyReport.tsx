import data from "@/content/kg-closures-vacancies.json";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import {
  breadcrumbJsonLd,
  datasetJsonLd,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";
import ParentFaq from "@/components/ParentFaq";
import KgVacancyTable, {
  type KgDistrictRow,
  type KgSchoolRow,
} from "@/components/KgVacancyTable";

export const kgVacancyIntro = {
  title: "香港幼稚園停辦與18區學位空缺地圖｜708筆K1至K3紀錄",
  intro:
    "2025/26學年全港幼稚園日校減至958所，26.0%核准學額未用；截至2026年11月3日，708筆校舍紀錄中550筆列有K1空缺（77.7%）。按18區查五年停辦數、學額與逐校K1-K3空缺。",
};

const path = "/lists/kg-closures-vacancies";
const title = "font-serif text-2xl font-bold leading-snug";
const link = "underline underline-offset-4 decoration-[var(--p-purple)]";
const n = (v: number) => v.toLocaleString("en-US");

export default function KgVacancyReport({ locale }: { locale: Locale }) {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const go = (href: string, label: string) => (
    <a
      className={link}
      href={href.startsWith("/") ? localeHref(href, locale) : href}
    >
      {t(label)}
    </a>
  );

  const assetBase = "/data/kg-closures-vacancies-" + locale;
  const maxAcc = Math.max(...data.yearly.map((y) => y.accommodation));

  const districts: KgDistrictRow[] = data.districts.map((d) => ({
    slug: d.slug,
    zh: d.zh,
    zhLabel: t(d.zh),
    en: d.en,
    closures: d.closures,
    enrolment2025: d.enrolment2025,
    vacancy2026_27: d.vacancy2026_27,
  }));

  const schools: KgSchoolRow[] = data.schools.map((s) => ({
    scrn: s.scrn,
    districtSlug: s.districtSlug,
    districtLabel: t(s.districtZh),
    nameTc: s.nameTc,
    nameLabel: t(s.nameTc),
    nameEn: s.nameEn,
    k1: s.k1,
    k2: s.k2,
    k3: s.k3,
    asAt: s.asAt,
    profileSlug: s.profileSlug,
  }));

  const v24 = data.vacancySnapshots["2024_25"];
  const v25 = data.vacancySnapshots["2025_26"];
  const v26 = data.vacancySnapshots["2026_27"];
  const y2019 = data.yearly.find((y) => y.year === 2019)!;
  const y2025 = data.yearly.find((y) => y.year === 2025)!;
  const totalClosures = districts.reduce((sum, d) => sum + d.closures.fiveYearTotal, 0);

  return (
    <div className="space-y-9">
      <nav className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
        <a
          className="rounded-lg bg-[#503683] px-4 py-3 font-semibold text-white"
          href="#schools"
        >
          {t("查708筆空缺紀錄")} ↓
        </a>
        <a className={link} href="#districts">
          {t("18區對照")}
        </a>
        <a className={link} href="#trend">
          {t("十年走勢")}
        </a>
        <a className={link} href="#method">
          {t("核對方法")}
        </a>
        <a className={link} href={`/data/kg-closures-vacancies-districts-${locale}.csv`} download>
          {t("18區匯總 CSV")}
        </a>
        <a className={link} href={`/data/kg-closures-vacancies-schools-${locale}.csv`} download>
          {t("708筆明細 CSV")}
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

      <aside
        aria-label={t("研究核心結論")}
        className="rounded-xl border-l-4 border-[var(--p-purple)] bg-purple-50/60 p-4 text-sm leading-relaxed text-[var(--p-fg)]"
      >
        <p className="m-0">
          <strong>{t("研究核心結論（2026 年 11 月名單核對）：")}</strong>
          {t(
            `教育局 2026 年 11 月 3 日的空缺表有 ${v26.totalSchools} 筆校舍紀錄，對應 701 個學校編號。K1 有空缺的佔 ${v26.k1YPct}%（${v26.k1Y} 筆），另有 ${v26.k1P} 筆正處理候補、${v26.k1N} 筆已額滿。表內沒有各校剩餘學額數目。`,
          )}
        </p>
      </aside>

      <section className="rounded-2xl border border-stone-300 px-4 py-5 sm:p-6">
        <h2 className={title}>{t("全港幼稚園規模與空缺現況")}</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 tabular-nums">
          <div className="rounded-xl bg-[#143f39] p-4 text-white">
            <span className="text-xs opacity-90">{t("2019→2025 日校淨減")}</span>
            <b className="mt-1 block text-2xl">
              {n(y2019.schoolsTotal - y2025.schoolsTotal)} {t("所")}
            </b>
            <span className="text-xs opacity-90">
              {n(y2019.schoolsTotal)} → {n(y2025.schoolsTotal)} {t("所")}
            </span>
          </div>
          <div className="rounded-xl border border-stone-300 p-4">
            <span className="text-xs text-[var(--p-secondary)]">
              {t("2020/21–2024/25 停辦")}
            </span>
            <b className="mt-1 block text-2xl">
              {totalClosures} {t("所")}
            </b>
            <span className="text-xs text-[var(--p-secondary)]">
              {t("含合併及搬遷")}
            </span>
          </div>
          <div className="rounded-xl border border-stone-300 p-4">
            <span className="text-xs text-[var(--p-secondary)]">
              {t("2025 年學額未用")}
            </span>
            <b className="mt-1 block text-2xl">{y2025.unusedPct}%</b>
            <span className="text-xs text-[var(--p-secondary)]">
              {n(y2025.unused)} / {n(y2025.accommodation)}
            </span>
          </div>
          <div className="rounded-xl border border-stone-300 p-4">
            <span className="text-xs text-[var(--p-secondary)]">
              {t("2026/27 K1 有空缺")}
            </span>
            <b className="mt-1 block text-2xl">{v26.k1YPct}%</b>
            <span className="text-xs text-[var(--p-secondary)]">
              {v26.k1Y} / {v26.totalSchools} {t("筆校舍紀錄")}
            </span>
          </div>
        </div>
        <p className="mt-4">
          {t(
            `2024/25 學年的空缺表有 ${v24.k1YPct}% 的紀錄列出 K1 空缺（${v24.k1Y}/${v24.totalSchools}），2025/26 為 ${v25.k1YPct}%（${v25.k1Y}/${v25.totalSchools}）。每份表只反映截數當天的狀態。2026/27 有 7 個學校編號各列兩個校舍編號，查詢時要對照完整編號和校址。`,
          )}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className={title}>{t("停辦最多與空缺率最高，不是同一批地區")}</h2>
        <p>
          {t(
            "把五年停辦分佈和最新K1空缺率並排來看，2020/21至2024/25停辦最多的是東區（15所）、沙田區（13所）和九龍城區（11所）。而2026/27開學後，按校舍紀錄統計，K1有空缺比例最高是葵青區（90.6%，48/53）和觀塘區（88.4%，61/69）。",
          )}
        </p>
        <p>
          {t(
            "灣仔區 14 筆 K1 紀錄中，8 筆有空缺、2 筆正處理候補、4 筆已額滿。九龍城區 44 筆中，三類分別有 29、8 和 7 筆。即使校舍有空缺，也要再問上午、下午或全日班，還有最早可以入學的月份。",
          )}
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {go("/tools/kg-subsidy-calculator", "試算幼稚園學費減免")}
          {go("/blog/kg-waitlist-transfer-guide", "沒有 offer、轉校與停辦後備指南")}
          {go("/schools/kindergarten/directory", "瀏覽全港幼稚園名錄")}
        </div>
      </section>

      <section className="space-y-4 scroll-mt-20" id="trend">
        <h2 className={title}>{t("2015–2025 年全港幼稚園日校、學額與在讀人數")}</h2>
        <p className="text-sm text-[var(--p-secondary)]">
          {t(
            "資料取自教育局《2025/26學年學生人數統計》表1.1及表2.1(A)。2020年數字反映10月中情況，其餘年份反映9月中情況；學額數字不涵蓋空置課室及空置幼兒中心部分。",
          )}
        </p>
        <div className="space-y-2 rounded-2xl border border-stone-300 p-4 text-sm tabular-nums">
          <div className="flex flex-wrap gap-4 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-stone-300" />
              {t("核准學額（條長）")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-[#117364]" />
              {t("實際在讀人數")}
            </span>
          </div>
          {data.yearly.map((row) => (
            <div
              key={row.year}
              className="grid items-center gap-2 border-t border-stone-200 pt-2 sm:grid-cols-[90px_1fr_175px]"
            >
              <div>
                <strong>{row.year}</strong>
                <span className="ml-2 text-xs text-[var(--p-secondary)]">
                  {n(row.schoolsTotal)} {t("所")}
                </span>
              </div>
              <div
                className="relative h-3.5 rounded bg-stone-200"
                style={{ width: `${(100 * row.accommodation) / maxAcc}%` }}
              >
                <div
                  className="h-full rounded bg-[#117364]"
                  style={{ width: `${(100 * row.enrolment) / row.accommodation}%` }}
                />
              </div>
              <div className="text-xs sm:text-right">
                {n(row.enrolment)} / {n(row.accommodation)}（{t("未用")} {row.unusedPct}%）
              </div>
            </div>
          ))}
        </div>
      </section>

      <KgVacancyTable
        districts={districts}
        initialSchools={schools.slice(0, 24)}
        totalSchools={schools.length}
        schoolsDataUrl={`/directory-data/kg-vacancy-schools-${locale}.json`}
        locale={locale}
      />

      <section className="space-y-3 scroll-mt-20" id="method">
        <h2 className={title}>{t("統計口徑與官方出處")}</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm">
          {data.meta.notes.map((note, idx) => (
            <li key={idx}>{t(note)}</li>
          ))}
          <li>
            {t(
              "2026年10月15日政府新聞公報指，2026/27學年網上《幼稚園及幼稚園暨幼兒中心概覽》涵蓋約930所幼稚園。該數字為概覽發布時收錄校數，與每年9月中《學生人數統計》（2025年958所）屬不同口徑，未作簡單相減推算。",
            )}
          </li>
          <li>
            {t(
              "2027/28學年K1學位空缺須待統一註冊期（2027年1月）過後，方由教育局分階段在收生安排專頁公布。現時查閱2026/27名單主要供即年插班、新來港入學及了解同區剩餘學額分佈參考。",
            )}
          </li>
        </ul>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm pt-2">
          {go(data.meta.sources.enrol_2025.url, "教育局《2025/26學生人數統計》PDF")}
          {go(data.meta.sources.lcq20_annex1.url, "立法會2024年12月二十題附件一")}
          {go(data.meta.sources.edb089_fc_2026.url, "立法會財委會EDB089答覆（第310–311頁）")}
          {go(data.meta.sources.vacancy_2026_27.url, "教育局2026/27 K1-K3空缺CSV")}
          {go(data.meta.sources.kgp_2026_press.url, "2026/27概覽新聞公報")}
        </div>
        <p className="text-sm text-[var(--p-secondary)]">
          {t("港學薈整理　2026年12月17日核對")}
        </p>
      </section>

      <ParentFaq
        locale={locale}
        path={path}
        items={[
          {
            question: "看到幼稚園還有 K1 空缺，是不是代表教學或管理較差？",
            answer:
              "空缺表只記錄當日能否補位。2026 年 11 月 3 日，708 筆紀錄有 550 筆列出 K1 空缺，表內沒有教學評分。家長可另查質素評核報告、師生比例和實際班制。",
          },
          {
            question: "報讀前怎樣評估一所幼稚園有沒有停辦風險？",
            answer:
              "先查校方有沒有公布合併、停開班別或改址，再問清楚新學年的開班安排及在讀生升班方案。教育局空缺表只列狀態，不能據此判斷空置人數或預測停辦。",
          },
          {
            question: "心儀的幼稚園在名單上寫「P」，或者完全沒出現在空缺名單怎麼辦？",
            answer:
              "「P」代表校方正處理候補名單上的申請。可向校方查詢是否接受補交資料。名單查不到的校舍，要直接問招生處，不能當作已經額滿。",
          },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            jsonLdGraph(locale, [
              webPageJsonLd({
                path,
                title: kgVacancyIntro.title,
                description: kgVacancyIntro.intro,
                locale,
                type: "CollectionPage",
                mainEntity: {
                  "@id": `${SITE_URL}${localeHref(path, locale)}#dataset`,
                },
              }),
              breadcrumbJsonLd(
                path,
                [
                  { name: "選校名單", path: "/lists" },
                  { name: "幼稚園停辦與18區學位空缺", path },
                ],
                locale,
              ),
              datasetJsonLd({
                path,
                name: kgVacancyIntro.title,
                description: kgVacancyIntro.intro,
                locale,
                dateModified: "2026-12-31",
                temporalCoverage: "2015/2027",
                variableMeasured: [
                  "708筆校舍K1至K3空缺狀態",
                  "18區停辦及新開幼稚園數目",
                  "全港幼稚園在讀人數與學額十年變化",
                ],
                distributions: [
                  {
                    name: "18區幼稚園空缺與停辦統計匯總表 (CSV)",
                    contentUrl: `/data/kg-closures-vacancies-districts-${locale}.csv`,
                    encodingFormat: "text/csv",
                  },
                  {
                    name: "708筆校舍空缺明細表 (CSV)",
                    contentUrl: `/data/kg-closures-vacancies-schools-${locale}.csv`,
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

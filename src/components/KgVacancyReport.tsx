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
  title: "香港幼稚園停辦與18區學位空缺地圖｜708校K1-K3實況",
  intro:
    "2025/26學年全港幼稚園日校減至958所，26.0%核准學額未用；截至2026年11月3日，708所公布空缺的參加計劃幼稚園中77.7%仍有K1空缺。按18區查五年停辦數、學額與逐校K1-K3空缺。",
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
          {t("查708校空缺")} ↓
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
          {t("708校明細 CSV")}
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
            `全港 ${v26.totalSchools} 所參加幼稚園教育計劃學校之中，${v26.k1YPct}%（${v26.k1Y} 校）列有 K1 學位空缺；結合教育局《2025/26 學生人數統計》，幼稚園在讀人數由 2015 年至 2025 年累計大幅回落，五年合計停辦 ${totalClosures} 所，選校更應重視同區班制與師生比。`,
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
              {v26.k1Y} / {v26.totalSchools} {t("所公布校")}
            </span>
          </div>
        </div>
        <p className="mt-4">
          {t(
            `從兩屆前後對比看，幼稚園學額過剩是全港整體現象，但落到個別地區，家長面對的鬆緊並不相同。2024/25學年公布空缺的${v24.totalSchools}所幼稚園中，K1有空缺佔${v24.k1YPct}%；2025/26增至${v25.k1YPct}%（${v25.k1Y}/${v25.totalSchools}）；2026/27學年708所中仍有${v26.k1Y}所列明K1有空缺，另有${v26.k1P}所正處理候補、僅${v26.k1N}所額滿。`,
          )}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className={title}>{t("停辦最多與空缺率最高，不是同一批地區")}</h2>
        <p>
          {t(
            "把五年停辦分佈和最新K1空缺率並排來看，2020/21至2024/25停辦最多的是東區（15所）、沙田區（13所）和九龍城區（11所）。而2026/27開學後，參加K1收生安排並公布空缺的學校之中，K1有空缺比例最高是葵青區（90.6%，48/53）和觀塘區（88.4%，61/69）。",
          )}
        </p>
        <p>
          {t(
            "相反，灣仔區（57.1%，8/14）和九龍城區（65.9%，29/44）仍有較高比例學校額滿或只剩候補名單。換句話說，新聞常見的「幼稚園結業潮」反映的是局部校網與舊區租金壓力，並不代表跨區熱門名校K1隨便都能插班；而在空缺較充裕的地區，家長更應把時間花在比較師生比例、全日照顧時段和接送距離，無須過度焦慮。",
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
              "不能直接這樣推斷。2026年11月公布的708所參加計劃幼稚園之中，有77.7%都列出K1空缺，這與全港K1入學人口由2015年的65,323人降至2025年的34,454人有關。判斷學校是否適合，應在《幼稚園概覽》核對師生比例、質素評核報告及實際班制。",
          },
          {
            question: "報讀前怎樣評估一所幼稚園有沒有停辦風險？",
            answer:
              "可先看三項公開資料：一是該校是否參加「幼稚園教育計劃」並設有政府或屋邨固定校舍（教育局另有搬遷津貼協助老化地區學校遷往新區）；二是查該校最近一次K1-K3空缺狀態是否連年有大量剩餘；三是留意校方有否在《概覽》公布合併、停開某班制或改址通知。",
          },
          {
            question: "心儀的幼稚園在名單上寫「P」，或者完全沒出現在708校名單怎麼辦？",
            answer:
              "「P」代表校方正處理候補名單上的申請，可致電學校查詢是否仍接受補交資料。若心儀學校沒有出現在名單內，通常是私立獨立或國際幼稚園（未參加K1收生安排統一公布），又或屬於並無公開空缺資料的個別校舍，須直接向學校招生處查詢。",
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
                dateModified: "2026-12-17",
                temporalCoverage: "2015–2026/2027",
                variableMeasured: [
                  "708所參加幼稚園教育計劃學校K1至K3空缺狀態",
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
                    name: "708所參加計劃幼稚園空缺明細表 (CSV)",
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

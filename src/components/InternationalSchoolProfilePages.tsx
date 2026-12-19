import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ParentFaq, { type ParentQuestion } from "@/components/ParentFaq";
import AdSlot from "@/components/ads/AdSlot";
import PartnerScenarioCard from "@/components/monetization/PartnerScenarioCard";
import AdmissionsAlertBox from "@/components/monetization/AdmissionsAlertBox";
import {
  L,
  LOCALE_META,
  languageAlternates,
  localeHref,
  otherLocale,
  type Locale,
} from "@/lib/i18n";
import {
  INTERNATIONAL_SCHOOLS,
  INTL_CHECKED_ON,
  INTL_CSV_SC,
  INTL_CSV_TC,
  getInternationalSchoolById,
  getInternationalSchoolStats,
  getPeerInternationalSchools,
  type InternationalRegion,
  type InternationalSchool,
} from "@/lib/international-schools";
import { SITE_URL } from "@/lib/seo";
import {
  WEBSITE_ID,
  breadcrumbJsonLd,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";

const REGION_ORDER: InternationalRegion[] = [
  "hk_island",
  "kowloon",
  "new_territories",
  "esf",
];

const REGION_LABELS: Record<Locale, Record<InternationalRegion, string>> = {
  tc: {
    hk_island: "港島及跨區",
    kowloon: "九龍",
    new_territories: "新界及離島",
    esf: "英基學校協會 ESF（含智新／啟新書院）",
  },
  sc: {
    hk_island: "港岛及跨区",
    kowloon: "九龙",
    new_territories: "新界及离岛",
    esf: "英基学校协会 ESF（含智新／启新书院）",
  },
};

function fmtHkd(value: number): string {
  return `HK$${value.toLocaleString("en-US")}`;
}

function fmtFeeRange(minFee: number, maxFee: number): string {
  return minFee === maxFee
    ? fmtHkd(minFee)
    : `${fmtHkd(minFee)} – ${fmtHkd(maxFee)}`;
}

function fmtDeltaZh(diff: number, baselineLabel: string, locale: Locale): string {
  if (diff === 0) return L(`與${baselineLabel}持平`, locale);
  const abs = fmtHkd(Math.abs(diff));
  return diff > 0
    ? L(`高於${baselineLabel} ${abs}/年`, locale)
    : L(`低於${baselineLabel} ${abs}/年`, locale);
}

function schoolNameByLocale(school: InternationalSchool, locale: Locale): string {
  return locale === "sc" ? school.nameSc : school.nameTc;
}

function trilingualAlternates(path: string, enPath: string): Record<string, string> {
  return {
    ...languageAlternates(path),
    en: enPath,
  };
}

export function internationalSchoolsDirectoryMetadata(locale: Locale): Metadata {
  const path = "/international-schools";
  const stats = getInternationalSchoolStats();
  const title = L("香港52所國際學校名單與2026/27學費總覽", locale);
  const description = L(
    `整理香港 ${stats.totalSchools} 所國際學校、英基 ESF 及私營獨立學校共 ${stats.totalGrades} 項官方學費檔；已核 2026/27 起跳中位數 ${fmtHkd(stats.medianStartFee2026)}，含 IB／A-Level／AP 課程、建校費、債券與教育局收費證明書原件。`,
    locale,
  );
  const canonical = localeHref(path, locale);
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: trilingualAlternates(path, "/en/international-schools"),
    },
    openGraph: {
      type: "website",
      siteName: L("港學薈", locale),
      title,
      description,
      url: canonical,
      locale: LOCALE_META[locale].ogLocale,
      images: [{ url: "/og-home.png", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-home.png"],
    },
  };
}

export function InternationalSchoolsDirectoryPage({ locale }: { locale: Locale }) {
  const t = (s: string) => L(s, locale);
  const path = "/international-schools";
  const canonical = localeHref(path, locale);
  const stats = getInternationalSchoolStats();
  const regionNames = REGION_LABELS[locale];
  const csvUrl = locale === "sc" ? INTL_CSV_SC : INTL_CSV_TC;

  const faqs: ParentQuestion[] = [
    {
      question: "香港 52 所國際學校名單涵蓋哪些類型學校？",
      answer: `本目錄共收錄 ${stats.totalSchools} 所香港國際學校、英基學校協會（ESF ${stats.esfCount} 校，含智新及啟新書院）及私營獨立學校，合計 ${stats.totalGrades} 項逐年級／課程組別學費紀錄。數據於 ${INTL_CHECKED_ON} 對照教育局收費證明書 PDF 及校方官網核對。`,
    },
    {
      question: "2026/27 香港國際學校全年學費中位數及區間是多少？",
      answer: `在已核實 2026/27 收費的 ${stats.verified2026Count} 所學校中，起跳全年學費中位數為 ${fmtHkd(stats.medianStartFee2026)}（僅計學費，不含建校費、債券、校車、膳食及校服）；最低起跳為 ${fmtHkd(stats.minStartFee2026)}/年，最高單年學費達 ${fmtHkd(stats.maxTuitionOverall)}/年（${stats.highestSchoolNameTc}）。英基標準小學學費為 HK$145,000/年，新生另須一次繳付 HK$38,000 建校費。`,
    },
    {
      question: "目錄中有多少學校設建校費或債券選項？持有債券是否保證錄取？",
      answer: `按官方公開文件核對，${stats.totalSchools} 校中有 ${stats.withCapitalLevyCount} 校列出建校費或設施費，${stats.withDebentureCount} 校提供債券、資本票據或提名權方案。持有債券或票據絕不保證錄取，學生仍須通過校方評估並視乎實際學位空缺。`,
    },
  ];

  const schema = jsonLdGraph(locale, [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}${canonical}#collection`,
      url: `${SITE_URL}${canonical}`,
      name: t("香港52所國際學校名單與2026/27學費總覽"),
      description: t(
        `香港 ${stats.totalSchools} 所國際學校、ESF 及 PIS 單校檔案目錄，含學費表、建校費／債券說明、課程與教育局 PDF。`,
      ),
      inLanguage: LOCALE_META[locale].htmlLang,
      dateModified: INTL_CHECKED_ON,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${SITE_URL}${canonical}#breadcrumb` },
    },
    breadcrumbJsonLd(
      path,
      [
        { name: "首頁", path: "/" },
        { name: "國際學校名單", path },
      ],
      locale,
    ),
  ]);

  return (
    <main className="min-h-screen bg-[var(--p-bg)] text-[var(--p-fg)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <SiteHeader locale={locale} compact />
      <div className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        <nav
          aria-label={t("麵包屑與語言切換")}
          className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--p-gray-300)] pb-4 text-sm text-[var(--p-secondary)]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Link href={localeHref("/", locale)} className="no-underline hover:underline">
              {t("首頁")}
            </Link>
            <span>/</span>
            <span className="text-[var(--p-fg)]">{t("國際學校名單")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={localeHref(path, otherLocale(locale))}
              className="underline underline-offset-4"
            >
              {locale === "tc" ? "简体" : "繁體"}
            </Link>
            <Link href="/en/international-schools" className="underline underline-offset-4">
              English
            </Link>
          </div>
        </nav>

        <header>
          <p className="m-0 font-mono text-xs uppercase tracking-wider text-[var(--p-secondary)]">
            {t(`官方收費證明書及校方官網核對 · 核對日期：${INTL_CHECKED_ON}`)}
          </p>
          <h1 className="m-0 mt-2 font-serif text-3xl font-bold leading-tight sm:text-4xl">
            {t("香港 52 所國際學校名單與 2026/27 學費總覽")}
          </h1>
          <p className="m-0 mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
            {t(
              `按港島、九龍、新界及英基（ESF）四大分區收錄 ${stats.totalSchools} 所國際學校獨立檔案頁。點擊學校可查閱逐年級學費表、6 年靜態學費估算、建校費與債券原件說明及同區橫向對比。`,
            )}
          </p>
        </header>

        <section
          aria-label={t("核心核驗基準")}
          className="my-6 rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-5"
        >
          <h2 className="m-0 font-serif text-lg font-bold">
            {t("2026/27 官方學費核心基準（僅計學費，港元）")}
          </h2>
          <ul className="mb-0 mt-3 list-disc space-y-1.5 pl-5 text-sm leading-7">
            <li>
              {t(
                `收錄規模：共 ${stats.totalSchools} 所學校、${stats.totalGrades} 項年級／課程收費檔（含 ${stats.verified2026Count} 所已核 2026/27、1 所曆年制 AISHK、2 所舊證參考 AIS／SRIS）。`,
              )}
            </li>
            <li>
              {t(
                `學費區間：已核 2026/27 校起跳學費中位數為 ${fmtHkd(stats.medianStartFee2026)}/年，最低 ${fmtHkd(stats.minStartFee2026)}/年，最高單年學費為 ${fmtHkd(stats.maxTuitionOverall)}/年（${schoolNameByLocale(INTERNATIONAL_SCHOOLS.find((s) => s.maxFee === stats.maxTuitionOverall) ?? INTERNATIONAL_SCHOOLS[0], locale)}）。`,
              )}
            </li>
            <li>
              {t(
                `英基 ESF（${stats.esfCount} 校）：標準小學 Y1–6 學費 HK$145,000/年，新生另須一次繳付 HK$38,000 不可退建校費。`,
              )}
            </li>
            <li>
              {t(
                `課程與額外費用：${stats.ibCount} 校設 IB、${stats.aLevelCount} 校設 GCE A-Level、${stats.apCount} 校設美式 AP；${stats.withCapitalLevyCount} 校列建校費或設施費，${stats.withDebentureCount} 校列債券或票據方案。`,
              )}
            </li>
          </ul>
        </section>

        <div className="my-6 flex flex-wrap gap-3 text-sm">
          <Link
            href={localeHref("/tools/international-school-fees", locale)}
            className="inline-flex min-h-10 items-center rounded-lg border border-[var(--p-fg)] bg-[var(--p-fg)] px-4 py-2 font-semibold text-[var(--p-bg)] no-underline hover:opacity-90"
          >
            {t("開啟 52 校互動篩選與並排對比器 →")}
          </Link>
          <a
            href={csvUrl}
            className="inline-flex min-h-10 items-center rounded-lg border border-[var(--p-gray-300)] px-4 py-2 font-semibold no-underline hover:bg-[var(--p-gray-100)]"
          >
            {t("下載 143 項收費 CSV")}
          </a>
          <Link
            href="/en/international-schools"
            className="inline-flex min-h-10 items-center rounded-lg border border-[var(--p-gray-300)] px-4 py-2 font-semibold no-underline hover:bg-[var(--p-gray-100)]"
          >
            English Directory (52 Profiles) →
          </Link>
        </div>

        {REGION_ORDER.map((region, regionIdx) => {
          const schools = INTERNATIONAL_SCHOOLS.filter((s) => s.region === region).sort(
            (a, b) => a.minFee - b.minFee,
          );
          const regionStat = stats.byRegion.find((r) => r.region === region);
          return (
            <section key={region} id={region} className="mt-10">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--p-gray-300)] pb-2">
                <h2 className="m-0 font-serif text-2xl font-bold">{regionNames[region]}</h2>
                <p className="m-0 font-mono text-xs text-[var(--p-secondary)]">
                  {t(
                    `${schools.length} 校 · 起跳中位數 ${fmtHkd(regionStat?.medianStartFee ?? 0)}/年`,
                  )}
                </p>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {schools.map((s) => {
                  const sName = schoolNameByLocale(s, locale);
                  const sCur = locale === "sc" ? s.curriculumSc : s.curriculumTc;
                  return (
                    <Link
                      key={s.id}
                      href={localeHref(`/international-schools/${s.id}`, locale)}
                      className="flex flex-col justify-between rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] p-4 no-underline transition-colors hover:bg-[var(--p-gray-100)]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="m-0 font-serif text-base font-bold leading-snug text-[var(--p-fg)]">
                            {sName}
                          </h3>
                          {s.feeStatus === "previous_cert" && (
                            <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                              {t("舊證參考")}
                            </span>
                          )}
                          {s.feeStatus === "2026_calendar" && (
                            <span className="shrink-0 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-900">
                              {t("曆年制")}
                            </span>
                          )}
                        </div>
                        <p className="m-0 mt-0.5 text-[11px] text-[var(--p-secondary)]">
                          {s.nameEn}
                        </p>
                        <p className="m-0 mt-1.5 line-clamp-2 text-xs leading-5 text-[var(--p-secondary)]">
                          {sCur}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-[var(--p-gray-200)] pt-2.5 text-xs">
                        <span className="font-mono font-semibold text-[var(--p-fg)]">
                          {fmtFeeRange(s.minFee, s.maxFee)}
                        </span>
                        <span className="text-[var(--p-secondary)]">{t("查看檔案 →")}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
              {regionIdx === 1 && <AdSlot placement="directory_mid" locale={locale} />}
            </section>
          );
        })}

        <ParentFaq items={faqs} locale={locale} path={path} />
      </div>
      <SiteFooter locale={locale} />
    </main>
  );
}

export function internationalSchoolDetailMetadata(
  slug: string,
  locale: Locale,
): Metadata {
  const school = getInternationalSchoolById(slug);
  if (!school) return {};
  const schoolName = schoolNameByLocale(school, locale);
  const path = `/international-schools/${school.id}`;
  const canonical = localeHref(path, locale);
  const feeRange = fmtFeeRange(school.minFee, school.maxFee);
  const curriculum = locale === "sc" ? school.curriculumSc : school.curriculumTc;
  const cohortNote =
    school.feeStatus === "previous_cert"
      ? L("（舊證參考／當屆待確認）", locale)
      : school.feeStatus === "2026_calendar"
        ? L("（2026/27 曆年制）", locale)
        : "";
  const title = L(`${schoolName} 2026/27學費、建校費、債券與課程`, locale);
  const description = L(
    `${schoolName}（${school.nameEn}）全年學費 ${feeRange}${cohortNote}。課程：${curriculum}。附教育局收費證明書 PDF、建校費／債券說明及同區對比。`,
    locale,
  );
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: trilingualAlternates(path, `/en/international-schools/${school.id}`),
    },
    openGraph: {
      type: "website",
      siteName: L("港學薈", locale),
      title,
      description,
      url: canonical,
      locale: LOCALE_META[locale].ogLocale,
      images: [{ url: "/og-home.png", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-home.png"],
    },
  };
}

export function InternationalSchoolDetailPage({
  slug,
  locale,
}: {
  slug: string;
  locale: Locale;
}) {
  const school = getInternationalSchoolById(slug);
  if (!school) notFound();

  const t = (s: string) => L(s, locale);
  const schoolName = schoolNameByLocale(school, locale);
  const path = `/international-schools/${school.id}`;
  const canonical = localeHref(path, locale);
  const stats = getInternationalSchoolStats();
  const regionStat = stats.byRegion.find((r) => r.region === school.region);
  const regionLabel = REGION_LABELS[locale][school.region];
  const curriculum = locale === "sc" ? school.curriculumSc : school.curriculumTc;
  const levyNote = locale === "sc" ? school.levyNoteSc : school.levyNoteTc;
  const address = locale === "sc" ? school.addressSc : school.addressTc;
  const peers = getPeerInternationalSchools(school, 4);

  const feeRange = fmtFeeRange(school.minFee, school.maxFee);
  const sixYearMin = school.minFee * 6;
  const sixYearMax = school.maxFee * 6;
  const vsAllMedian = school.minFee - stats.medianStartFee2026;
  const vsRegionMedian = regionStat
    ? school.minFee - regionStat.medianStartFee
    : 0;

  const cohortBadge =
    school.feeStatus === "previous_cert"
      ? t("舊證參考／當屆待確認")
      : school.feeStatus === "2026_calendar"
        ? t("2026/27 曆年制")
        : t("已核實 2026/27");

  const faqs: ParentQuestion[] = [
    {
      question: `${schoolName} 2026/27 全年學費是多少？`,
      answer: `${schoolName}（${school.nameEn}）公開 ${school.grades.length} 項年級／課程組別學費檔，全年學費區間為 ${feeRange}（${cohortBadge}）。以上金額僅計學費，不含建校費、債券、校車、膳食、校服及選修考試費。`,
    },
    {
      question: `${schoolName} 有建校費或債券要求嗎？持有債券是否保證取錄？`,
      answer: `${levyNote} 任何債券、資本票據或提名權均不保證錄取，申請人仍須通過校方評核並視乎實際學位空缺。`,
    },
    {
      question: `${schoolName} 提供什麼課程？學費在同區屬什麼水平？`,
      answer: `${schoolName} 課程為：${curriculum}。其起跳年學費 ${fmtHkd(school.minFee)}，${fmtDeltaZh(vsAllMedian, `全港已核 2026/27 中位數（${fmtHkd(stats.medianStartFee2026)}）`, locale)}，${fmtDeltaZh(vsRegionMedian, `${regionLabel}中位數（${fmtHkd(regionStat?.medianStartFee ?? 0)}）`, locale)}。`,
    },
  ];

  const schema = jsonLdGraph(locale, [
    {
      ...webPageJsonLd({
        path,
        title: `${schoolName} 2026/27學費、建校費、債券與課程`,
        description: `${schoolName}（${school.nameEn}）官方收費證明書學費表、建校費／債券說明及同區對比。`,
        locale,
        mainEntity: { "@id": `${SITE_URL}${canonical}#school` },
      }),
      dateModified: INTL_CHECKED_ON,
    },
    {
      "@type": "School",
      "@id": `${SITE_URL}${canonical}#school`,
      name: schoolName,
      alternateName: school.nameEn,
      url: school.schoolFeesUrl,
      ...(address
        ? {
            address: {
              "@type": "PostalAddress",
              streetAddress: address,
              addressRegion: "Hong Kong",
              addressCountry: "HK",
            },
          }
        : {}),
    },
    breadcrumbJsonLd(
      path,
      [
        { name: "首頁", path: "/" },
        { name: "國際學校名單", path: "/international-schools" },
        { name: schoolName, path },
      ],
      locale,
    ),
  ]);

  return (
    <main className="min-h-screen bg-[var(--p-bg)] text-[var(--p-fg)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <SiteHeader locale={locale} compact />
      <article className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        <nav
          aria-label={t("麵包屑與語言切換")}
          className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--p-gray-300)] pb-4 text-sm text-[var(--p-secondary)]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Link href={localeHref("/", locale)} className="no-underline hover:underline">
              {t("首頁")}
            </Link>
            <span>/</span>
            <Link
              href={localeHref("/international-schools", locale)}
              className="no-underline hover:underline"
            >
              {t("國際學校名單")}
            </Link>
            <span>/</span>
            <span className="text-[var(--p-fg)]">{schoolName}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={localeHref(path, otherLocale(locale))}
              className="underline underline-offset-4"
            >
              {locale === "tc" ? "简体" : "繁體"}
            </Link>
            <Link
              href={`/en/international-schools/${school.id}`}
              className="underline underline-offset-4"
            >
              English
            </Link>
          </div>
        </nav>

        <header>
          <p className="m-0 font-mono text-xs uppercase tracking-wider text-[var(--p-secondary)]">
            {regionLabel} · {t(`核對日期：${INTL_CHECKED_ON}`)} · {cohortBadge}
          </p>
          <h1 className="m-0 mt-2 font-serif text-3xl font-bold leading-tight sm:text-4xl">
            {schoolName}
          </h1>
          <p className="m-0 mt-1 text-sm text-[var(--p-secondary)]">{school.nameEn}</p>
        </header>

        {school.feeStatus === "previous_cert" && (
          <div
            role="note"
            className="my-5 rounded-xl border border-amber-400/70 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
          >
            <strong>{t("資料提示（舊證參考）：")}</strong>
            {t(
              `於 ${INTL_CHECKED_ON} 核對時，教育局網站或校方頁面仍未更新至當屆 2026/27 最新收費。報讀前請直接向校方索取最新書面收費表確認。`,
            )}
          </div>
        )}

        <section
          aria-label={t("關鍵學費與課程摘要")}
          className="my-6 rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-5"
        >
          <h2 className="m-0 font-serif text-lg font-bold">
            {t("核心結論速覽（僅計全年學費）")}
          </h2>
          <ul className="mb-0 mt-3 list-disc space-y-1.5 pl-5 text-sm leading-7">
            <li>
              <strong>{t("全年學費區間：")}</strong>
              <span className="font-mono font-semibold">{feeRange}</span>
              {t(`（共 ${school.grades.length} 項年級／課程組別）`)}
            </li>
            <li>
              <strong>{t("市場水平對比：")}</strong>
              {t(
                `起跳學費 ${fmtHkd(school.minFee)}，${fmtDeltaZh(vsAllMedian, `全港已核 2026/27 中位數（${fmtHkd(stats.medianStartFee2026)}）`, locale)}；${fmtDeltaZh(vsRegionMedian, `${regionLabel}中位數（${fmtHkd(regionStat?.medianStartFee ?? 0)}）`, locale)}。`,
              )}
            </li>
            <li>
              <strong>{t("課程體系：")}</strong>
              {curriculum}（{school.curricula.join("、")}）
            </li>
            {address && (
              <li>
                <strong>{t("登記校址：")}</strong>
                {address}
              </li>
            )}
            <li>
              <strong>{t("建校費／債券摘要：")}</strong>
              {levyNote}
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="m-0 font-serif text-2xl font-bold">
            {t("1. 2026/27 分級全年學費表")}
          </h2>
          <p className="m-0 mt-1 text-sm text-[var(--p-secondary)]">
            {t(
              "以下為教育局收費證明書及校方網站公布之全年學費（港元），不含建校費、債券、報名費、校車、膳食、校服及選修考試費。",
            )}
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--p-gray-300)]">
            <table className="w-full min-w-[500px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--p-gray-300)] bg-[var(--p-gray-100)]">
                  <th className="px-4 py-3 font-semibold">{t("年級／組別")}</th>
                  <th className="px-4 py-3 font-semibold">{t("全年學費（港元）")}</th>
                  <th className="px-4 py-3 font-semibold">{t("適用學年／狀態")}</th>
                </tr>
              </thead>
              <tbody>
                {school.grades.map((g, idx) => {
                  const gLabel = locale === "sc" ? g.gradeSc : g.gradeTc;
                  const yLabel = locale === "sc" ? g.academicYearSc : g.academicYearTc;
                  return (
                  <tr
                    key={`${gLabel}-${yLabel}-${idx}`}
                    className="border-b border-[var(--p-gray-200)] last:border-b-0"
                  >
                    <td className="px-4 py-3 font-medium">
                      {gLabel}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold whitespace-nowrap">
                      {fmtHkd(g.annualFee)}
                    </td>
                    <td className="px-4 py-3 text-[var(--p-secondary)]">
                      {yLabel}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="m-0 mt-3 text-xs leading-6 text-[var(--p-secondary)]">
            <strong>{t("6 年靜態學費小計參考：")}</strong>
            {sixYearMin === sixYearMax
              ? fmtHkd(sixYearMin)
              : `${fmtHkd(sixYearMin)} – ${fmtHkd(sixYearMax)}`}
            {t(
              "（僅按現行年費乘以 6 年估算，假設學費不調整，未計入建校費、債券及其他雜費）。",
            )}
          </p>
        </section>

        <AdSlot placement="report_mid" locale={locale} />

        <section className="mt-10">
          <h2 className="m-0 font-serif text-2xl font-bold">
            {t("2. 建校費、債券條款與官方原件核查")}
          </h2>
          <div className="mt-4 rounded-xl border border-[var(--p-gray-300)] p-5 text-sm leading-7">
            <div className="mb-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-[var(--p-gray-300)] px-2.5 py-1 font-medium">
                {t("建校費／設施費：")}
                {t(school.hasCapitalLevy ? "有列出" : "未列出")}
              </span>
              <span className="rounded-full border border-[var(--p-gray-300)] px-2.5 py-1 font-medium">
                {t("債券／票據選項：")}
                {t(school.hasDebenture ? "有列出" : "未列出")}
              </span>
            </div>
            <p className="m-0 text-[var(--p-fg)]">{levyNote}</p>
            <p className="m-0 mt-2 text-xs text-[var(--p-secondary)]">
              {t(
                "重要提醒：持有債券、資本票據或提名權均不保證取錄，學生仍須通過評核並視乎學位空缺。",
              )}
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <a
                href={school.feeCertificateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center rounded-lg border border-[var(--p-gray-300)] px-3.5 py-2 font-medium no-underline hover:bg-[var(--p-gray-100)]"
              >
                {t("教育局收費證明書 PDF ↗")}
              </a>
              <a
                href={school.schoolFeesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center rounded-lg border border-[var(--p-gray-300)] px-3.5 py-2 font-medium no-underline hover:bg-[var(--p-gray-100)]"
              >
                {t("校方官方學費頁 ↗")}
              </a>
              {school.edbProfileUrls.map((url, idx) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center rounded-lg border border-[var(--p-gray-300)] px-3.5 py-2 font-medium no-underline hover:bg-[var(--p-gray-100)]"
                >
                  {t(
                    `教育局國際學校名冊${school.edbProfileUrls.length > 1 ? ` ${idx + 1}` : ""} ↗`,
                  )}
                </a>
              ))}
              {school.reportSlugs.map((reportSlug) => (
                <Link
                  key={reportSlug}
                  href={localeHref(`/reports/${reportSlug}`, locale)}
                  className="inline-flex min-h-10 items-center rounded-lg border border-[var(--p-fg)] bg-[var(--p-fg)] px-3.5 py-2 font-semibold text-[var(--p-bg)] no-underline hover:opacity-90"
                >
                  {t("查看本校 8 章深度報告 →")}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="m-0 font-serif text-2xl font-bold">
            {t("3. 同課程／同預算區間橫向對比")}
          </h2>
          <p className="m-0 mt-1 text-sm text-[var(--p-secondary)]">
            {t("依共同課程標籤、同分區及最接近起跳年學費自動匹配 4 所可比學校。")}
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--p-gray-300)]">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--p-gray-300)] bg-[var(--p-gray-100)]">
                  <th className="px-4 py-3 font-semibold">{t("學校名稱")}</th>
                  <th className="px-4 py-3 font-semibold">{t("分區")}</th>
                  <th className="px-4 py-3 font-semibold">{t("課程標籤")}</th>
                  <th className="px-4 py-3 font-semibold">{t("全年學費（港元）")}</th>
                  <th className="px-4 py-3 font-semibold">{t("與本校起跳差額")}</th>
                </tr>
              </thead>
              <tbody>
                {peers.map((peer) => {
                  const startDiff = peer.minFee - school.minFee;
                  return (
                    <tr
                      key={peer.id}
                      className="border-b border-[var(--p-gray-200)] last:border-b-0"
                    >
                      <td className="px-4 py-3 font-medium">
                        <Link
                          href={localeHref(`/international-schools/${peer.id}`, locale)}
                          className="underline underline-offset-2"
                        >
                          {schoolNameByLocale(peer, locale)}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-[var(--p-secondary)]">
                        {REGION_LABELS[locale][peer.region].split("（")[0]}
                      </td>
                      <td className="px-4 py-3 text-[var(--p-secondary)]">
                        {peer.curricula.join(", ")}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold whitespace-nowrap">
                        {fmtFeeRange(peer.minFee, peer.maxFee)}
                      </td>
                      <td className="px-4 py-3 font-mono whitespace-nowrap text-[var(--p-secondary)]">
                        {startDiff === 0
                          ? t("相同")
                          : `${startDiff > 0 ? "+" : "-"}${fmtHkd(Math.abs(startDiff))}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
            <Link
              href={localeHref("/international-schools", locale)}
              className="underline underline-offset-4"
            >
              {t("← 返回 52 所國際學校名單")}
            </Link>
            <Link
              href={localeHref("/tools/international-school-fees", locale)}
              className="underline underline-offset-4"
            >
              {t("開啟 52 校互動篩選與並排對比器 →")}
            </Link>
            <Link
              href="/en/guides/international-schools-hong-kong"
              className="underline underline-offset-4"
            >
              {t("閱讀英文國際學校指南 →")}
            </Link>
          </div>
        </section>

        <PartnerScenarioCard
          partnerId="hk-education-savings"
          placement="zh_intl_school_partner"
          pageType="intl_school"
          locale={locale}
          customHeadline={t("國際學校學費與跨境教育儲蓄方案位")}
          customSummary={t(
            "預留予香港持牌教育儲蓄或跨境家庭理財機構，協助規劃 6–12 年學費、建校費與海外升學現金流。",
          )}
        />

        <AdmissionsAlertBox
          locale={locale}
          defaultStage="primary"
          placement="intl_school_detail"
          entryPage={canonical}
        />

        <AdSlot placement="school_detail_mid" locale={locale} />
        <ParentFaq items={faqs} locale={locale} path={path} />
      </article>
      <SiteFooter locale={locale} />
    </main>
  );
}

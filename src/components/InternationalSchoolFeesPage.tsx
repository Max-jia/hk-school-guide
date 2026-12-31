import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ParentFaq from "@/components/ParentFaq";
import AdSlot from "@/components/ads/AdSlot";
import AdmissionsAlertBox from "@/components/monetization/AdmissionsAlertBox";
import PartnerScenarioCard from "@/components/monetization/PartnerScenarioCard";
import InternationalSchoolFeesClient, {
  type IntlFeesLabels,
  type IntlSchoolView,
} from "@/components/InternationalSchoolFeesClient";
import {
  INTERNATIONAL_SCHOOLS,
  INTL_CHECKED_ON,
  INTL_CSV_SC,
  INTL_CSV_TC,
  getInternationalSchoolStats,
} from "@/lib/international-schools";
import { L, languageAlternates, localeHref, otherLocale, type Locale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import {
  EDUCATION_DATA_CATALOGS,
  ORGANIZATION_ID,
  breadcrumbJsonLd,
  datasetJsonLd,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";

const PATH = "/tools/international-school-fees";
const TITLE = "2026/27 香港國際學校學費、建校費與 IB／A-Level／AP 對比器";
const DESC =
  "彙整香港教育局國際學校名冊與收費證明書共 52 所學校、143 項逐年級收費紀錄（核對日期 2026-12-09），可按地區、IB／A-Level／AP 課程及預算篩選，最多 3 所並排對比學費、債券與建校費條款。";

export function internationalSchoolFeesMetadata(locale: Locale): Metadata {
  const url = localeHref(PATH, locale);
  const tTitle = L(TITLE, locale);
  const tDesc = L(DESC, locale);
  return {
    title: tTitle,
    description: tDesc,
    alternates: { canonical: url, languages: languageAlternates(PATH) },
    openGraph: {
      title: tTitle,
      description: tDesc,
      url,
      images: [{ url: "/og-home.png", width: 1200, height: 630, alt: tTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: tTitle,
      description: tDesc,
      images: ["/og-home.png"],
    },
  };
}

function buildLabels(locale: Locale): IntlFeesLabels {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  return {
    searchPlaceholder: t("搜中英文校名、簡稱（如 CIS、HKIS、ESF、Harrow）或地址…"),
    regionAll: t("全部區域（52 校）"),
    regionLabels: {
      hk_island: t("港島／跨區"),
      kowloon: t("九龍"),
      new_territories: t("新界／離島"),
      esf: t("英基 ESF（含智新／啓新）"),
    },
    curriculumLabel: t("課程體系："),
    curricula: {
      all: t("全部"),
      IB: "IB",
      "A-Level": "A-Level",
      AP: "AP",
      British: t("英式"),
      American: t("美式"),
      CA_AU: t("加拿大／澳洲"),
      Other: t("法／德／日／韓／其他"),
    },
    budgetLabel: t("起跳年學費預算"),
    budgets: {
      all: t("全部預算範圍"),
      under160: t("HK$160,000 以下起跳"),
      "160to220": t("HK$160,000–220,000 起跳"),
      over220: t("HK$220,000 以上起跳"),
    },
    sortLabel: t("排序方式"),
    sorts: {
      min_asc: t("按最低年學費：由低至高"),
      min_desc: t("按最低年學費：由高至低"),
      max_desc: t("按最高年學費：由高至低"),
    },
    onlyWithReport: t("僅顯示站內附深度報告學校（16 校）"),
    reset: t("重設篩選"),
    resultPrefix: t("符合"),
    resultSuffix: t("所學校"),
    compareTitle: t("並排對比托盤"),
    compareHint: t("選滿 2 至 3 所學校即自動展開橫向對比表。"),
    compareClear: t("清空對比"),
    compareRowTuition: t("全年純學費區間"),
    compareRowSixYr: t("6 年靜態純學費估算"),
    compareRowSixYrNote: t("未計加費、建校費及債券"),
    compareRowCurriculum: t("課程與銜接"),
    compareRowLevy: t("建校費／債券原件備註"),
    compareRowSources: t("官方原件"),
    compareAdd: t("加入對比"),
    compareAdded: t("已加入"),
    compareMaxAlert: t("每次最多並排對比 3 所學校，請先取消其中一所再加入。"),
    badgePrevCert: t("舊證參考"),
    badgeCalendar: t("曆年學費"),
    badgeDebenture: t("含債券／票據"),
    badgeLevy: t("含建校費"),
    badgeReport: t("附深度報告"),
    annualUnit: t("/ 年（純學費）"),
    gradesHeading: t("已核逐年級全年學費（港元）"),
    levyHeading: t("建校費／債券及其他限制："),
    certLink: t("教育局收費證明書 PDF"),
    schoolFeeLink: t("校方官網收費頁"),
    reportLinkPrefix: t("深度報告"),
    emptyState: t("沒有符合條件的國際學校，請放寬篩選條件或重設。"),
  };
}

export default function InternationalSchoolFeesPage({
  locale,
}: {
  locale: Locale;
}) {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const stats = getInternationalSchoolStats();
  const path = localeHref(PATH, locale);
  const fullUrl = SITE_URL + path;
  const csvLocales = [locale, otherLocale(locale)];
  const link = "underline underline-offset-4 decoration-[var(--p-purple)]";

  const faq = [
    {
      question: "香港國際學校入讀第一年，除了全年學費還要預備哪些費用？",
      answer:
        "以 2026/27 價目計算（不含校車、餐費與校服）：英基一般小學 Y1 首年約 HK$185,800（145,000 學費＋2,800 報名＋38,000 一次建校費）；香港美國學校（ASHK）G1 首年約 HK$242,200（含 45,000 首年建校費）；香港國際學校（HKIS）G1 首年約 HK$273,100（含 15,000 新生入學費及 24,500 年度建校費）。",
    },
    {
      question: "建校費（Capital Levy）和債券（Debenture）有甚麼分別？",
      answer:
        "建校費多數不可退還，按年或一次性繳付；個人或公司債券則通常可按條款於離校並清繳欠費後贖回（例如新加坡國際學校個人債券一般 HK$200,000、新加坡護照學生 HK$120,000，離校六個月後按條款贖回），但仍須先備現金並核對公司津貼政策。任何債券均不構成免評核錄取保證。",
    },
    {
      question: "為何美國國際學校（AIS）與弘爵國際學校在本表標示「舊證參考」？",
      answer:
        "本工具嚴格以 2026 年 12 月 9 日核對到的教育局收費證明書及校方公開頁面為準。當時 AIS 校方收費頁仍標 2025/26、弘爵證明書於 2022–2023 年生效，故特意分開標記，提醒家長在申請前向校方書面確認當屆最新價目。",
    },
    {
      question: "香港有哪些高中國際課程（IBDP／A-Level／AP／HSC／OSSD）？",
      answer:
        "漢基（CIS）、德瑞英文部（GSIS）、香港加拿大國際（CDNIS）、墨爾文、香港學堂、新加坡國際（SISHK）、耀中及多所英基中學提供 IBDP；哈羅（Harrow）與啟歷（Kellett）主打英國 A-Level；香港國際學校（HKIS）與九龍塘美國國際（AIS）提供美式 AP；香港澳洲國際（AISHK）可選 HSC 或 IBDP（2026 曆年相差 HK$44,500）。",
    },
  ];

  const schema = jsonLdGraph(locale, [
    {
      ...webPageJsonLd({
        path: PATH,
        title: TITLE,
        description: DESC,
        locale,
        mainEntity: { "@id": `${fullUrl}#application` },
      }),
      dateModified: INTL_CHECKED_ON,
    },
    {
      "@type": "WebApplication",
      "@id": `${fullUrl}#application`,
      url: fullUrl,
      name: t(TITLE),
      description: t(DESC),
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      provider: { "@id": ORGANIZATION_ID },
      inLanguage: locale === "tc" ? "zh-Hant-HK" : "zh-Hans",
    },
    datasetJsonLd({
      path: PATH,
      name: "2026/27 香港 52 所國際學校學費、建校費與課程結構化數據集",
      description: DESC,
      locale,
      dateModified: INTL_CHECKED_ON,
      temporalCoverage: "2026/2027",
      variableMeasured: [
        "全年純學費（港元）",
        "建校費與債券限制條款",
        "IB / A-Level / AP / 英式 / 美式課程路線",
      ],
      distributions: [
        {
          name: "2026/27 香港國際學校逐年級收費 CSV（繁體）",
          contentUrl: INTL_CSV_TC,
          encodingFormat: "text/csv",
        },
        {
          name: "2026/27 香港国际学校逐年级收费 CSV（简体）",
          contentUrl: INTL_CSV_SC,
          encodingFormat: "text/csv",
        },
      ],
    }),
    breadcrumbJsonLd(
      PATH,
      [
        { name: "首頁", path: "/" },
        { name: "選校工具", path: "/tools" },
        { name: "國際學校學費對比器", path: PATH },
      ],
      locale,
    ),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <SiteHeader locale={locale} />
      <main className="mx-auto w-full min-w-0 max-w-6xl space-y-6 px-4 pb-16 pt-8 leading-relaxed text-[var(--p-fg)] sm:px-8 [overflow-wrap:anywhere]">
        <nav className="flex flex-wrap justify-between gap-4 text-sm">
          <div className="flex flex-wrap gap-4">
            <a className={link} href={localeHref("/tools", locale)}>
              {t("← 全部選校工具")}
            </a>
            <a
              className={link}
              href={localeHref("/blog/hong-kong-international-school-fees-2026-27", locale)}
            >
              {t("詳讀國際學校學費攻略")}
            </a>
            <Link className={link} href="/en/datasets/international-school-fees-2026">
              English Version (/en)
            </Link>
          </div>
          <a className={link} href={localeHref(PATH, otherLocale(locale))}>
            {locale === "tc" ? "简体" : "繁體"}
          </a>
        </nav>

        <header className="max-w-4xl">
          <p className="m-0 font-mono text-xs uppercase tracking-wider text-[var(--p-secondary)]">
            {t(`官方收費證明書及校方官網核對 · 核對日期：${INTL_CHECKED_ON}`)}
          </p>
          <h1 className="m-0 mt-2 font-serif text-balance text-3xl font-bold leading-tight md:text-4xl">
            {t(TITLE)}
          </h1>
          <p className="m-0 mt-3 text-base leading-7 text-[var(--p-secondary)]">
            {t(DESC)}
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            {csvLocales.map((language) => (
              <a
                key={language}
                href={language === "sc" ? INTL_CSV_SC : INTL_CSV_TC}
                className="inline-flex min-h-10 items-center rounded-lg border border-[var(--p-fg)] px-4 py-2 font-semibold hover:bg-[var(--p-gray-100)]"
              >
                {t(`逐年級收費 CSV（${language === "sc" ? "簡體" : "繁體"}）`)}
              </a>
            ))}
            <a
              href={localeHref("/international-schools", locale)}
              className="inline-flex min-h-10 items-center rounded-lg border border-[var(--p-gray-300)] px-4 py-2 font-semibold hover:bg-[var(--p-gray-100)]"
            >
              {t("瀏覽 52 所國際學校單校檔案 →")}
            </a>
            <a
              href={localeHref("/tools/hk-education-cost-calculator", locale)}
              className="inline-flex min-h-10 items-center rounded-lg border border-[var(--p-gray-300)] px-4 py-2 font-semibold hover:bg-[var(--p-gray-100)]"
            >
              {t("比較直私／官津 15 年學費總帳 →")}
            </a>
          </div>
        </header>

        <section
          aria-label={t("關鍵統計基準")}
          className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {[
            { label: t("收錄國際／英基學校"), val: `${stats.totalSchools} ${t("校")}` },
            { label: t("逐年級官方收費紀錄"), val: `${stats.totalGrades} ${t("項")}` },
            {
              label: t("2026/27 起跳學費中位數"),
              val: `HK$${stats.medianStartFee2026.toLocaleString("en-US")}`,
            },
            {
              label: t("最高單年學費（CIS）"),
              val: `HK$${stats.maxTuitionOverall.toLocaleString("en-US")}`,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-3.5"
            >
              <p className="m-0 text-xs text-[var(--p-secondary)]">{item.label}</p>
              <p className="m-0 mt-1 font-mono text-lg font-bold text-[var(--p-fg)] sm:text-xl">
                {item.val}
              </p>
            </div>
          ))}
        </section>

        <InternationalSchoolFeesClient
          schools={INTERNATIONAL_SCHOOLS.map<IntlSchoolView>((s) => ({
            id: s.id,
            name: locale === "sc" ? s.nameSc : s.nameTc,
            nameEn: s.nameEn,
            region: s.region,
            curricula: s.curricula,
            curriculum: locale === "sc" ? s.curriculumSc : s.curriculumTc,
            curriculumEn: s.curriculumEn,
            levyNote: locale === "sc" ? s.levyNoteSc : s.levyNoteTc,
            hasDebenture: s.hasDebenture,
            hasCapitalLevy: s.hasCapitalLevy,
            address: locale === "sc" ? s.addressSc : s.addressTc,
            feeStatus: s.feeStatus,
            minFee: s.minFee,
            maxFee: s.maxFee,
            grades: s.grades.map((g) => ({
              grade: locale === "sc" ? g.gradeSc : g.gradeTc,
              fee: g.annualFee,
            })),
            feeCertificateUrl: s.feeCertificateUrl,
            schoolFeesUrl: s.schoolFeesUrl,
            reportSlugs: s.reportSlugs,
          }))}
          locale={locale}
          labels={buildLabels(locale)}
        />

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {EDUCATION_DATA_CATALOGS.map(({ platform, url }) => (
            <a key={url} href={url} className={link}>
              {t(`港學薈數據合輯（${platform}）`)}
            </a>
          ))}
        </div>

        <AdSlot placement="tool_after_result" locale={locale} />

        <PartnerScenarioCard
          partnerId="hk-education-savings"
          placement="intl_fees_partner"
          pageType="tool"
          locale={locale}
          customHeadline={t("國際學校學費、債券現金流與跨境家庭保障合作席位")}
          customSummary={t("面向比較港幣 15–36 萬／年國際學校的家庭，預留予合規持牌教育儲蓄、跨境繳費或醫療保障機構作透明介紹。")}
        />

        <AdmissionsAlertBox
          locale={locale}
          defaultStage="primary"
          placement="intl_school_fees"
          entryPage={path}
        />

        <ParentFaq items={faq} locale={locale} path={PATH} />
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}

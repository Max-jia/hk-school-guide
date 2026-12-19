import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ToolGuide from "@/components/ToolGuide";
import AdSlot from "@/components/ads/AdSlot";
import AdmissionsAlertBox from "@/components/monetization/AdmissionsAlertBox";
import PartnerScenarioCard from "@/components/monetization/PartnerScenarioCard";
import EducationCostCalculatorClient, {
  type EducationCostLabels,
} from "@/components/EducationCostCalculatorClient";
import { getEducationCostBundle } from "@/lib/education-cost-data";
import {
  L,
  languageAlternates,
  localeHref,
  otherLocale,
  type Locale,
} from "@/lib/i18n";

const path = "/tools/hk-education-cost-calculator";
const title = "香港 15 年升學（K1–S6）真實學費總帳計算機";
const desc =
  "打通 716 個幼稚園校舍、93 所直資／私立小學教育局收費證明書及全部 56 所直資中學 S1–S6 逐級實收學費，將「官方核定純學費」與「自訂雜費估算」嚴格分列，一鍵比較全官津與直私升學路線 15 年現金流。";

export function educationCostMetadata(locale: Locale): Metadata {
  const url = localeHref(path, locale);
  const localizedTitle = L(title, locale);
  const localizedDesc = L(desc, locale);
  return {
    title: localizedTitle,
    description: localizedDesc,
    alternates: {
      canonical: url,
      languages: languageAlternates(path),
    },
    openGraph: {
      title: localizedTitle,
      description: localizedDesc,
      url,
      images: [{ url: "/og-home.png", width: 1200, height: 630, alt: localizedTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: localizedTitle,
      description: localizedDesc,
      images: ["/og-home.png"],
    },
  };
}

function buildLabels(locale: Locale): EducationCostLabels {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  return {
    presetsTitle: t("快速載入四種真實升學路線"),
    stageKgTitle: t("幼稚園 (K1–K3)"),
    stagePrimaryTitle: t("小學 (P1–P6)"),
    stageSecondaryTitle: t("中學 (S1–S6)"),
    freeOptionKg: t("免費半日幼園 (HK$0)"),
    freeOptionPrimary: t("官立／資助小學 (HK$0)"),
    freeOptionSecondary: t("官立／資助中學 (HK$0)"),
    customSchoolOption: t("指定收費校舍"),
    searchKgPlaceholder: t("搜幼稚園校名或地區（716 校舍）…"),
    searchPrimaryPlaceholder: t("搜直資／私立小學名稱（93 校）…"),
    searchSecondaryPlaceholder: t("搜直資中學名稱或地區（56 校）…"),
    certPdfLink: t("教育局收費證明書 PDF"),
    schoolProfileLink: t("學校檔案"),
    reportLink: t("深度報告"),
    fiveYearChangePrefix: t("近五年累計變化"),
    fiveYearChangeSuffix: t(""),
    remissionPrefix: t("減免政策："),
    assumptionsTitle: t("可選推算條件（預設關閉，首屏嚴格按現行官方收費表計算）"),
    inflationLabel: t("未來年均學費加幅情境假設"),
    inflationNote: t("0% 代表純按 2026/27 官方核定金額靜態累算；調高後將標記為「情境推算」。"),
    inflationOffTag: t("0%（純官方現行標準）"),
    inflationOnTag: t("情境推算"),
    extrasToggleLabel: t("加計自訂非學費開支估算（校車／午膳／書簿校服／課外活動）"),
    extrasMonthsLabel: t("按每年 10 個上學月獨立分欄計入，絕不混入官方純學費金額。"),
    extrasUnitPerMonth: t("HK$/月"),
    extrasBusLabel: t("校車／交通"),
    extrasLunchLabel: t("午膳膳食"),
    extrasBooksLabel: t("書簿／校服雜費"),
    extrasActivityLabel: t("課外活動／補習"),
    summaryTitle: t("15 年（K1–S6）總帳與分階段彙總"),
    summaryOfficialLabel: t("15 年官方純學費總額"),
    summaryOfficialSub: t("口徑：按現行官方核定收費表計算"),
    summaryProjectionNote: t("口徑：含年均加幅情境推算"),
    summaryKgSubLabel: t("幼稚園 (K1–K3)"),
    summaryPrimarySubLabel: t("小學 (P1–P6)"),
    summarySecondarySubLabel: t("中學 (S1–S6)"),
    summaryPeakLabel: t("單年學費最高年級"),
    summaryExtrasLabel: t("15 年自訂非學費雜項估算"),
    summaryGrandTotalLabel: t("純學費＋雜項推算總支出"),
    chartTitle: t("K1 至 S6 逐年現金流走勢"),
    chartLegendKg: t("幼稚園"),
    chartLegendPrimary: t("小學"),
    chartLegendSecondary: t("中學"),
    chartLegendExtras: t("非學費雜項"),
    tableYearCol: t("年級"),
    tableStageCol: t("階段"),
    tableOfficialCol: t("純學費"),
    tableExtrasCol: t("雜項"),
    tableTotalCol: t("合計"),
    stageNames: {
      kg: t("幼稚園"),
      primary: t("小學"),
      secondary: t("中學"),
    },
    relatedToolsTitle: t("繼續核對與節省開支工具"),
    relatedKgSubsidy: t("幼稚園學費減免計算機（試算家庭實際自付額）"),
    relatedPrimaryFees: t("93 所直資及私立小學五年學費變化表"),
    relatedP2SPathways: t("135 所一條龍／直屬／聯繫小學升中圖譜"),
    yearsUnit: t("年"),
  };
}

function pickWithRequired<T>(
  list: T[],
  keyOf: (item: T) => string,
  requiredKeys: Set<string>,
  limit: number,
): T[] {
  const required = list.filter((item) => requiredKeys.has(keyOf(item)));
  const rest = list.filter((item) => !requiredKeys.has(keyOf(item)));
  return [...required, ...rest].slice(0, limit);
}

export default function EducationCostCalculatorPage({
  locale,
}: {
  locale: Locale;
}) {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const bundle = getEducationCostBundle(locale);
  const initialBundle = {
    kgs: pickWithRequired(
      bundle.kgs,
      (k) => k.optionKey,
      new Set(bundle.presets.map((p) => p.kgSlug).filter((v): v is string => Boolean(v))),
      12,
    ),
    primaries: pickWithRequired(
      bundle.primaries,
      (p) => p.optionKey,
      new Set(bundle.presets.map((p) => p.primaryId).filter((v): v is string => Boolean(v))),
      12,
    ),
    secondaries: pickWithRequired(
      bundle.secondaries,
      (s) => s.id,
      new Set(bundle.presets.map((p) => p.secondaryId).filter((v): v is string => Boolean(v))),
      12,
    ),
    presets: bundle.presets,
  };
  const labels = buildLabels(locale);
  const link = "underline underline-offset-4 decoration-[var(--p-purple)]";

  return (
    <>
      <SiteHeader locale={locale} />
      <main className="mx-auto w-full min-w-0 max-w-6xl space-y-6 px-4 pb-16 pt-8 leading-relaxed text-[var(--p-fg)] sm:px-8 [overflow-wrap:anywhere]">
        <nav className="flex flex-wrap justify-between gap-4 text-sm">
          <div className="flex flex-wrap gap-4">
            <a className={link} href={localeHref("/tools", locale)}>
              {t("← 全部選校工具")}
            </a>
            <a
              className={link}
              href={localeHref("/lists/primary-fee-changes", locale)}
            >
              {t("93所小學五年學費報告")}
            </a>
            <a
              className={link}
              href={localeHref("/tools/kg-subsidy-calculator", locale)}
            >
              {t("幼稚園學費減免計算機")}
            </a>
          </div>
          <a className={link} href={localeHref(path, otherLocale(locale))}>
            {locale === "tc" ? "简体" : "繁體"}
          </a>
        </nav>

        <header className="max-w-3xl">
          <h1 className="font-serif text-balance text-3xl font-bold leading-tight md:text-4xl">
            {t(title)}
          </h1>
          <p className="mt-3 text-lg">{t(desc)}</p>
        </header>

        <EducationCostCalculatorClient
          bundle={initialBundle}
          dataUrl={`/api/tool-data/education-cost/${locale}`}
          locale={locale}
          labels={labels}
        />

        <AdSlot placement="tool_after_result" locale={locale} />
        <PartnerScenarioCard
          partnerId="hk-education-savings"
          placement="cost_calculator_partner"
          pageType="tool"
          locale={locale}
          customHeadline={t("15 年升學現金流規劃／教育儲蓄合作席位")}
          customSummary={t("面向正試算直私與國際學校多年現金流的家庭，預留予香港持牌教育儲蓄、跨境繳費或醫療保障機構作透明合規介紹。")}
        />
        <AdmissionsAlertBox
          locale={locale}
          defaultStage="primary"
          placement="education_cost_calculator"
          entryPage={localeHref(path, locale)}
        />
        <ToolGuide slug="hk-education-cost-calculator" locale={locale} skipAd />
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}

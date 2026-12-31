import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ToolGuide from "@/components/ToolGuide";
import P2SPathwaysClient, {
  type P2SPathwaysLabels,
} from "@/components/P2SPathwaysClient";
import { getPrimaryToSecondaryPathways } from "@/lib/p2s-pathways";
import {
  L,
  languageAlternates,
  localeHref,
  otherLocale,
  type Locale,
} from "@/lib/i18n";

const path = "/tools/primary-to-secondary-pathways";
const title = "小一選校逆推升中圖譜｜135所一條龍・直屬・聯繫小學與中學實證";
const desc =
  "打通全港 135 所具升中銜接小學（32 龍 / 28 直屬 / 75 聯繫）與 209 條《中學概覽》對應中學實證，按2027/28初中擬開科目、學士實際入讀人數或比例、小一校網與學費測考條件逆推選校。";

export function p2sPathwaysMetadata(locale: Locale): Metadata {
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

function buildLabels(
  locale: Locale,
  counts: {
    emi: number;
    deg: number;
    free: number;
    zeroExam: number;
  },
): P2SPathwaysLabels {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  return {
    typeAllLabel: t("全部銜接學校"),
    typeCards: [
      {
        key: "through-train",
        title: t("一條龍"),
        quotaText: t("官方規定：100% 直升結龍中學"),
        desc: t("小六畢業生選擇直升即可入讀結龍中學（須放棄申請其他參加派位中學）。"),
      },
      {
        key: "direct",
        title: t("直屬"),
        quotaText: t("官方規定：最多預留 85% 統一派位學額"),
        desc: t("扣除重讀及自行位後，Band 1 及 Band 2 小六生可享最高 85% 預留額。"),
      },
      {
        key: "feeder",
        title: t("聯繫"),
        quotaText: t("官方規定：最多預留 25% 統一派位學額"),
        desc: t("扣除重讀及自行位後，聯繫中學可為名單內小學預留最多 25% 學位。"),
      },
    ],
    searchPlaceholder: t("搜小學名稱、對應中學名、校網號或分區…"),
    allFinance: t("全部資助類別"),
    financeOptions: [
      { value: "gov-aided", label: t("免費官立及資助小學") },
      { value: "dss", label: t("直資小學") },
      { value: "private", label: t("私立小學") },
    ],
    allDistricts: t("全港 18 區"),
    allSexes: t("全部收生性別"),
    sexOptions: [
      { value: "男女", label: t("男女校") },
      { value: "男", label: t("男校") },
      { value: "女", label: t("女校") },
    ],
    toggleEmiSec: t(`2027/28 初中擬開科目英文欄列數學 (${counts.emi})`),
    toggleDegreeSec: t(`對應中學公開學士實際入讀 (${counts.deg})`),
    toggleFreePrimary: t(`只看免費官津小一 (${counts.free})`),
    toggleZeroExamP1: t(`小一全年 0 測考 (${counts.zeroExam})`),
    sortLabel: t("排序："),
    sortOptions: [
      { value: "linkage", label: t("按銜接強度（龍→直屬→聯繫）") },
      { value: "fee", label: t("按小一全年學費由低至高") },
      { value: "net", label: t("按小一校網編號") },
    ],
    resetBtn: t("重設條件"),
    showingPrefix: t("顯示"),
    showingMid: t("/"),
    showingSuffix: t("所小學"),
    emptyState: t("沒有符合上述逆推條件的小學與升中路線，請放寬條件重試。"),
    primarySectionLabel: t("小學端入口"),
    secondarySectionLabel: t("對應銜接中學實證"),
    netPrefix: t("校網"),
    netSuffix: t("網"),
    partBPrefix: t("2025乙部首三"),
    freeGovAidedFee: t("免費（官立／資助）"),
    assessPrefix: t("小一"),
    assessTestUnit: t("測"),
    assessExamUnit: t("考"),
    zeroExamBadge: t("小一全年 0 全科測考"),
    primaryReportBtn: t("小學深度評核報告"),
    classesUnit: t("班中一"),
    secondaryReportBtn: t("中學深度評核報告"),
    interviewGuideBtn: t("2027 中一面試指南"),
    schoolsUnit: t("校"),
  };
}

export default function P2SPathwaysPage({ locale }: { locale: Locale }) {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const bundle = getPrimaryToSecondaryPathways(locale);
  const initialBundle = {
    summary: bundle.summary,
    districts: bundle.districts,
    items: bundle.items.slice(0, 24),
  };
  const labels = buildLabels(locale, {
    emi: bundle.summary.hasEmiSecondaryCount,
    deg: bundle.summary.hasDegreeEvidenceCount,
    free: bundle.summary.freeGovAidedCount,
    zeroExam: bundle.summary.zeroExamP1Count,
  });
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
              href={localeHref("/lists/secondary-emi-dse-2026", locale)}
            >
              {t("439校中學授課語言與透明度報告")}
            </a>
            <a
              className={link}
              href={localeHref("/tools/school-net-map", locale)}
            >
              {t("香港地址查校網地圖")}
            </a>
            <a
              className={link}
              href={localeHref("/tools/s1-discretionary-matcher", locale)}
            >
              {t("中一自行配對器")}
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

        <section className="rounded-2xl border border-stone-300 bg-stone-50/70 p-4 text-xs leading-relaxed text-[var(--p-secondary)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-[var(--p-fg)]">
            <strong>{t("官方制度與數據口徑（非坊間 Band 標籤）")}</strong>
            <div className="flex flex-wrap gap-4 text-xs">
              <a
                className={link}
                href="https://www.edb.gov.hk/tc/edu-system/primary-secondary/spa-systems/secondary-spa/general-info/index.html"
              >
                {t("教育局中學學位分配辦法")}
              </a>
              <a className={link} href="https://www.chsc.hk/ssp2026/">
                {t("《中學概覽 2026/27》")}
              </a>
            </div>
          </div>
          <p className="mt-2">
            {t(
              `本站共核對 135 所列明一條龍（${bundle.summary.countsByType["through-train"]}）、直屬（${bundle.summary.countsByType.direct}）或聯繫（${bundle.summary.countsByType.feeder}）中學的小學，涉及 ${bundle.summary.totalSecondaryRefs} 條中學銜接紀錄（其中 ${bundle.summary.matchedSecondaryRefs} 條直連《中學概覽》439 校實證庫，其餘 3 條為未納入官津直資名冊的私立／國際中學）。`,
            )}
          </p>
        </section>

        <P2SPathwaysClient
          bundle={initialBundle}
          dataUrl={`/api/tool-data/p2s-pathways/${locale}`}
          locale={locale}
          labels={labels}
        />

        <ToolGuide slug="primary-to-secondary-pathways" locale={locale} />
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}

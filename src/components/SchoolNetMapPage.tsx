import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ToolGuide from "@/components/ToolGuide";
import SchoolNetMapClient, {
  type SchoolNetMapLabels,
} from "@/components/SchoolNetMapClient";
import { getAllNetMapData } from "@/lib/school-net-lookup";
import {
  L,
  languageAlternates,
  localeHref,
  otherLocale,
  type Locale,
} from "@/lib/i18n";

const path = "/tools/school-net-map";
const title = "香港地址／屋苑一鍵查校網與 36 校網升學地圖";
const desc =
  "輸入香港街道門牌或屋苑名稱，即時連接香港政府地址解析服務（ALS）取得 HK80 實測座標並對應教育局 36 個小一校網官方多邊形邊界；同時比較各網 2025 乙部首三志願比率、2027/28 官津小學名冊與已核驗屋苑。";

export function schoolNetMapMetadata(locale: Locale): Metadata {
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

function buildLabels(locale: Locale): SchoolNetMapLabels {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  return {
    searchTitle: t("輸入地址、街道或屋苑即時核對所屬小一校網"),
    searchPlaceholder: t(
      "例如：太古城、英皇道1號、畢架山一號、日出康城、啟德沐泰街",
    ),
    searchButton: t("查詢座標與校網"),
    searching: t("定位及比對中…"),
    presetsLabel: t("快速試查："),
    presets: [
      t("太古城"),
      t("英皇道1號"),
      t("畢架山一號"),
      t("日出康城"),
      t("啟德沐泰街"),
    ],
    alsResultTitle: t("政府地址解析 (ALS) 實測定位"),
    alsCoordsLabel: t("HK80 座標"),
    alsMappedNetLabel: t("邊界判定校網："),
    alsDistrictLabel: t("行政分區："),
    alsEmpty: t("ALS 暫未找到精確門牌配對，請嘗試加入門牌號或屋苑全名。"),
    alsError: t("暫時無法連接香港政府地址解析服務，您仍可透過下方本地屋苑庫或點擊地圖查閱。"),
    otherCandidatesLabel: t("其他候選地址："),
    localEstateTitle: t("本站已核驗屋苑資料庫配對"),
    localEstateLinkText: t("查看分座地址表"),
    zoomFullHk: t("全港 36 網全景"),
    zoomUrbanCore: t("港島＋九龍放大"),
    colorByRate: t("按 2025 乙部首三志願比率"),
    colorByCount: t("按 2027 官津小學數量"),
    legendRate: [
      t("≥78% 較高"),
      t("70–77.9% 中等"),
      t("62–69.9% 偏緊"),
      t("<62% 競爭較緊"),
    ],
    legendCount: [
      t("18 所或以上"),
      t("13–17 所"),
      t("9–12 所"),
      t("8 所或以下"),
    ],
    noStatsLabel: t("未設單獨統計／離島併表"),
    quickPickerTitle: t("36 校網分區快速點選"),
    regions: {
      hk: t("港島區 (5 個校網)"),
      kln: t("九龍區 (10 個校網)"),
      nt: t("新界及離島 (21 個校網)"),
    },
    netPrefix: t("校網"),
    netSuffix: t("小一學校網"),
    schoolsUnit: t("所"),
    quotaPrefix: t("自行學額"),
    quotaSuffix: t("個"),
    metricSchools: t("2027 官津小學"),
    metricRate2025: t("2025 乙部首三志願"),
    metricRate2024Prefix: t("2024年"),
    metricTotal2025: t("2025 總獲派兒童"),
    metricDiscretionaryPrefix: t("自行 "),
    metricCentralPrefix: t("統一 "),
    deepAnalysisLink: t("校網深度選校攻略 →"),
    allocationListLink: t("36網兩年派位數據表"),
    simulatorLink: t("乙部填表模擬"),
    estatesTitle: t("網內已核驗屋苑"),
    noEstatesNote: t("暫無同名屋苑記錄，可先點選校網號或輸入街道門牌精確定位。"),
    schoolsTitle: t("2027/28 官立及資助小學名冊"),
    reportTag: t("深度評核報告"),
    viewSchoolTag: t("學校檔案"),
    hoveredNetPrefix: t("校網"),
    mapAriaLabel: t("香港 36 個小一校網互動地圖"),
    focusResultNetBtn: t("鎖定此校網"),
    disclaimerNote: t(
      "校網邊界採用教育局空間數據共享平台（CSDI）官方小一校網多邊形與香港政府地政總署／資科辦地址解析服務（ALS）HK80 座標交叉核對；大型屋苑不同期數或大廈可能橫跨鄰近校網，正式遞交《小一入學申請表》前請務必以住址證明及教育局最新統一派位選校表為準。",
    ),
  };
}

export default function SchoolNetMapPage({ locale }: { locale: Locale }) {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const mapBundle = getAllNetMapData(locale);
  const labels = buildLabels(locale);
  const link = "underline underline-offset-4 decoration-[var(--p-purple)]";

  return (
    <>
      <SiteHeader locale={locale} />
      <main className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-8 leading-relaxed text-[var(--p-fg)] sm:px-8 [overflow-wrap:anywhere]">
        <nav className="flex flex-wrap justify-between gap-4 text-sm">
          <div className="flex flex-wrap gap-4">
            <a className={link} href={localeHref("/tools", locale)}>
              {t("← 全部選校工具")}
            </a>
            <a className={link} href={localeHref("/estates", locale)}>
              {t("300個屋苑地址核對")}
            </a>
            <a
              className={link}
              href={localeHref("/lists/p1-allocation-2025", locale)}
            >
              {t("36網乙部首三志願報告")}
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

        <section className="rounded-2xl border border-stone-300 bg-stone-50/70 p-4 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <strong>{t("兩項官方公開數據交叉核對")}</strong>
            <div className="flex flex-wrap gap-4 text-xs">
              <a
                className={link}
                href="https://portal.csdi.gov.hk/csdi-webpage/dataset/edb_rcd_1633320960920_77011"
              >
                {t("教育局 CSDI 校網邊界數據集")}
              </a>
              <a
                className={link}
                href="https://data.gov.hk/en-data/dataset/hk-dpo-als_01-als"
              >
                {t("香港政府地址解析服務 (ALS)")}
              </a>
            </div>
          </div>
          <p className="mt-2 text-xs text-[var(--p-secondary)]">
            {t(
              "我們預先將教育局 36 個小一校網官方 HK1980 方格網多邊形轉換為精準幾何查詢層與 SVG 地圖：輸入地址後先由政府 ALS 取得實測座標，再以點在多邊形內演算法（Point-in-Polygon）反查校網，同時比對本站 300 個已核驗屋苑的分座紀錄與 2027/28 官津小學名冊。",
            )}
          </p>
        </section>

        <SchoolNetMapClient
          mapBundle={mapBundle}
          locale={locale}
          labels={labels}
          defaultNet={41}
        />

        <ToolGuide slug="school-net-map" locale={locale} />
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}

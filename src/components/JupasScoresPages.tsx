import Link from "next/link";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ParentFaq, { type ParentQuestion } from "@/components/ParentFaq";
import AdSlot from "@/components/ads/AdSlot";
import PartnerScenarioCard from "@/components/monetization/PartnerScenarioCard";
import AdmissionsAlertBox from "@/components/monetization/AdmissionsAlertBox";
import JupasScoresExplorerClient from "@/components/JupasScoresExplorerClient";
import { UGC_UNIVERSITIES } from "@/lib/dse-jupas";
import {
  JUPAS_ALL_PROGRAMMES,
  JUPAS_SCORES_CHECKED_ON,
  JUPAS_SCORES_CSV_PATH,
  JUPAS_UNIVERSITY_IDS,
  formatScoreNum,
  getJupasGlobalStats,
  getJupasUniversityBundle,
  getJupasUniversityName,
  uniScoreBasisLabel,
  uniWarningText,
  type JupasUniversityId,
} from "@/lib/jupas-scores";
import {
  L,
  LOCALE_META,
  languageAlternates,
  localeHref,
  otherLocale,
  type Locale,
} from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import {
  WEBSITE_ID,
  breadcrumbJsonLd,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";

const INDEX_PATH = "/jupas-scores";
const EN_INDEX_PATH = "/en/jupas-scores";

function uniSummaries(locale: Locale) {
  const stats = getJupasGlobalStats();
  return stats.byUniversity.map((u) => {
    const full = UGC_UNIVERSITIES.find((x) => x.id === u.id)!;
    return {
      id: u.id,
      shortEn: u.shortEn,
      label: getJupasUniversityName(full, locale),
      totalProgrammes: u.totalProgrammes,
      primaryMetric: u.primaryMetric,
    };
  });
}

export function jupasScoresIndexMetadata(locale: Locale): Metadata {
  const stats = getJupasGlobalStats();
  const title = L(
    `2026 香港八大 JUPAS 收生分數總庫（${stats.totalProgrammes} 門官方課程 PDF 核實）`,
    locale,
  );
  const description = L(
    `直接整理香港八大資助大學 2026 官方 JUPAS 收生分數 PDF（核對日 ${JUPAS_SCORES_CHECKED_ON}）：涵蓋港大、中大、科大、理大、城大、浸大、嶺大、教大共 ${stats.totalProgrammes} 門課程，列明 8.5／7 分制、公式比重及 2027 門檻，附免費 CSV 下載。`,
    locale,
  );
  const canonical = localeHref(INDEX_PATH, locale);
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        ...languageAlternates(INDEX_PATH),
        en: EN_INDEX_PATH,
      },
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

export function JupasScoresIndexPage({ locale }: { locale: Locale }) {
  const t = (s: string) => L(s, locale);
  const stats = getJupasGlobalStats();
  const canonical = localeHref(INDEX_PATH, locale);
  const url = `${SITE_URL}${canonical}`;
  const summaries = uniSummaries(locale);

  const faqs: ParentQuestion[] = [
    {
      question: "為何不可直接將理大（PolyU）或浸大（HKBU）的分數與港大、中大橫向比大小？",
      answer:
        "各大學官方計分基數並不一致：理大將 8.5 分制等級再乘以課程權重（5／7／10），總分處於約 150–350 量級；浸大官方 PDF 公布的是加權 Best 5 均分（Mean）及單科等級示例，而非中位數總分；中大大多數課程用 8.5 加分制，但 JS4501／JS4502 醫學保留傳統 7 分制。解讀時請務必核對各校獨立專頁的官方公式。",
    },
    {
      question: "本頁的 2026 收生分數是否保證 2027 年同樣分數即可獲錄取？",
      answer:
        "不保證。全部 337 門課程數據均為 2026 JUPAS 正式遴選（Main Round）的歷史參考值，實際錄取受當屆報讀人數、成績分布、課程公式調整（例如城大 2027 統一改按 5 科及 3 檔權重）、面試表現及 Band 志願排序影響。",
    },
    {
      question: "本頁數據來源是什麼？能否免費下載 CSV 作研究或升學整理？",
      answer:
        `全部數據於 ${JUPAS_SCORES_CHECKED_ON} 直接解析自八大官方網站及 JUPAS 系統公布的 2026 收生分數 PDF，並附原文直鏈供核查。歡迎下載本頁免費提供的匯總 CSV，惟非商業引用請保留官方來源連結及口徑說明。`,
    },
    {
      question: "如何結合我的預期 DSE 成績評估 2027 八大入學門檻？",
      answer:
        "你可先使用本站「2027 HKDSE 與 JUPAS 八大計分器」，同步換算 7 分制與 8.5 加分制 Best 5／Best 6 並診斷 332A33／332A22 門檻，再回到本總庫查看心儀課程的歷史收生分數與官方科目比重。",
    },
  ];

  const schema = jsonLdGraph(locale, [
    {
      "@type": "CollectionPage",
      "@id": `${url}#collection`,
      url,
      name: t(`2026 香港八大 JUPAS 收生分數總庫（${stats.totalProgrammes} 門官方課程）`),
      description: t(
        `核對自八所教資會資助大學 2026 官方 JUPAS PDF 的收生分數總庫，含 ${stats.totalPublishedNumeric} 門已公布數值課程及免費 CSV 下載。`,
      ),
      inLanguage: LOCALE_META[locale].htmlLang,
      dateModified: JUPAS_SCORES_CHECKED_ON,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    breadcrumbJsonLd(
      INDEX_PATH,
      [
        { name: "首頁", path: "/" },
        { name: "2026 八大 JUPAS 收生分數", path: INDEX_PATH },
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
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        <nav
          aria-label={t("麵包屑與語言切換")}
          className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--p-gray-300)] pb-4 text-sm text-[var(--p-secondary)]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Link href={localeHref("/", locale)} className="no-underline hover:underline">
              {t("首頁")}
            </Link>
            <span>/</span>
            <span className="text-[var(--p-fg)]">{t("2026 八大 JUPAS 收生分數")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={localeHref(INDEX_PATH, otherLocale(locale))}
              className="underline underline-offset-4"
            >
              {locale === "tc" ? "简体" : "繁體"}
            </Link>
            <Link href={EN_INDEX_PATH} className="underline underline-offset-4">
              English
            </Link>
          </div>
        </nav>

        <header>
          <p className="m-0 font-mono text-xs uppercase tracking-wider text-[var(--p-secondary)]">
            {t(`八大官方 2026 JUPAS PDF 核實 · 核對日期：${JUPAS_SCORES_CHECKED_ON}`)}
          </p>
          <h1 className="m-0 mt-2 font-serif text-3xl font-bold leading-tight sm:text-4xl">
            {t(`2026 香港八大 JUPAS 收生分數總庫（${stats.totalProgrammes} 門課程）`)}
          </h1>
          <p className="m-0 mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
            {t(
              `一次檢索港大、中大、科大、理大、城大、浸大、嶺大及教大共 ${stats.totalProgrammes} 門官方課程（${stats.totalPublishedNumeric} 門具數值紀錄，4 門官方標示新開辦或數據不足），逐一保留原始換分制、科目比重及官方 PDF 連結。`,
            )}
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm font-medium">
            <Link
              href={localeHref("/tools/dse-jupas-calculator", locale)}
              className="rounded-xl bg-[var(--p-fg)] px-4 py-2.5 text-[var(--p-bg)] no-underline hover:opacity-90"
            >
              {t("先算我的 2027 DSE Best 5／6 與門檻 →")}
            </Link>
            <a
              href={JUPAS_SCORES_CSV_PATH}
              download
              className="rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] px-4 py-2.5 text-[var(--p-fg)] no-underline hover:bg-[var(--p-gray-200)]"
            >
              {t("下載八大匯總 CSV（337 行）")}
            </a>
          </div>
        </header>

        {/* 八大專頁入口卡片 */}
        <section aria-label={t("八大收生分數專頁")} className="mt-8">
          <h2 className="m-0 font-serif text-xl font-bold">
            {t("按大學進入獨立專頁（含 2027 門檻與官方 PDF）")}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {JUPAS_UNIVERSITY_IDS.map((uniId) => {
              const bundle = getJupasUniversityBundle(uniId);
              const u = bundle.university;
              return (
                <Link
                  key={uniId}
                  href={localeHref(`/jupas-scores/${uniId}`, locale)}
                  className="group rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] p-4 no-underline transition-colors hover:bg-[var(--p-gray-100)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--p-secondary)]">
                      {u.jupasPrefix}* · {u.gerCode}
                    </span>
                    <span className="rounded-full bg-[var(--p-gray-100)] px-2 py-0.5 text-[11px] font-medium text-[var(--p-fg)] group-hover:bg-[var(--p-bg)]">
                      {bundle.meta.totalProgrammes} {t("課")}
                    </span>
                  </div>
                  <h3 className="m-0 mt-2 font-serif text-lg font-bold text-[var(--p-fg)]">
                    {getJupasUniversityName(u, locale)}
                  </h3>
                  <p className="m-0 mt-1 text-xs leading-5 text-[var(--p-secondary)]">
                    {uniScoreBasisLabel(uniId, locale)}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        <JupasScoresExplorerClient
          locale={locale}
          programmes={JUPAS_ALL_PROGRAMMES}
          universities={summaries}
        />

        <AdSlot placement="directory_mid" locale={locale} />

        <PartnerScenarioCard
          partnerId="hk-overseas-admissions"
          placement="jupas_scores_partner"
          pageType="tool"
          locale={locale}
          customHeadline={t("JUPAS 改選與海外大學並申規劃合作席位")}
          customSummary={t(
            "預留予收費透明、無保錄承諾的持牌升學諮詢機構，協助 DSE 家庭同時評估八大聯招與英澳美大學申請。",
          )}
        />

        <AdmissionsAlertBox
          locale={locale}
          defaultStage="secondary"
          placement="jupas_scores_index"
          entryPage={canonical}
        />

        <ParentFaq items={faqs} locale={locale} path={INDEX_PATH} />
      </div>
      <SiteFooter locale={locale} />
    </main>
  );
}

export function jupasUniversityMetadata(
  uniId: JupasUniversityId,
  locale: Locale,
): Metadata {
  const bundle = getJupasUniversityBundle(uniId);
  const name = getJupasUniversityName(bundle.university, locale);
  const shortEn = bundle.university.shortEn;
  const path = `/jupas-scores/${uniId}`;
  const enPath = `/en/jupas-scores/${uniId}`;

  const title = L(
    `2026 ${name}（${shortEn}）JUPAS 收生分數｜${bundle.meta.totalProgrammes} 門課程與 2027 門檻`,
    locale,
  );
  const description = L(
    `核對自 ${shortEn} 官方 2026 JUPAS 收生分數 PDF（核對日 ${JUPAS_SCORES_CHECKED_ON}）：全部 ${bundle.meta.totalProgrammes} 門課程收分、${bundle.university.gerCode} 最低門檻、換算制及官方原文直鏈。`,
    locale,
  );
  const canonical = localeHref(path, locale);
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        ...languageAlternates(path),
        en: enPath,
      },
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

export function JupasUniversityPage({
  uniId,
  locale,
}: {
  uniId: JupasUniversityId;
  locale: Locale;
}) {
  const t = (s: string) => L(s, locale);
  const bundle = getJupasUniversityBundle(uniId);
  const u = bundle.university;
  const name = getJupasUniversityName(u, locale);
  const path = `/jupas-scores/${uniId}`;
  const enPath = `/en/jupas-scores/${uniId}`;
  const canonical = localeHref(path, locale);
  const url = `${SITE_URL}${canonical}`;
  const summaries = uniSummaries(locale);
  const warning = uniWarningText(uniId, locale);

  const metricLabel = bundle.meta.primaryMetric === "mean" ? "均分（Mean）" : "中位數（Median）";
  const rangeText =
    bundle.minPrimaryScore !== null && bundle.maxPrimaryScore !== null
      ? `${formatScoreNum(bundle.minPrimaryScore)} – ${formatScoreNum(bundle.maxPrimaryScore)}`
      : "—";

  const uniFaqs: ParentQuestion[] = [
    {
      question: `${name}（${u.shortEn}）2027 屆通用最低入學門檻及換分制是什麼？`,
      answer: `${name} 2027 屆通用最低要求為 ${u.gerCode}。${locale === "sc" ? u.noteSc : u.noteTc}${
        u.exceptionTc ? ` ${locale === "sc" ? u.exceptionSc : u.exceptionTc}` : ""
      }`,
    },
    {
      question: `如果其中一科差 1 級，報讀 ${u.shortEn} 是否有機會獲彈性收生考慮？`,
      answer: `${locale === "sc" ? u.flexibleRuleSc : u.flexibleRuleTc}`,
    },
    {
      question: `這份 ${u.shortEn} 2026 收生分數的統計口徑來自哪裡？`,
      answer: `全部 ${bundle.meta.totalProgrammes} 門課程（${bundle.meta.publishedNumericCount} 門具數值）直接提取自 ${u.shortEn} 官方 2026 JUPAS 收生分數 PDF（核對日 ${JUPAS_SCORES_CHECKED_ON}），主指標${metricLabel}分布於 ${rangeText}（不同課程權重各異，僅供參考）。`,
    },
  ];

  const schema = jsonLdGraph(locale, [
    webPageJsonLd({
      path,
      title: `2026 ${name}（${u.shortEn}）JUPAS 收生分數`,
      description: `${u.shortEn} 2026 官方 PDF 提取 ${bundle.meta.totalProgrammes} 門課程收分與 2027 門檻（核對日 ${JUPAS_SCORES_CHECKED_ON}）。`,
      locale,
    }),
    breadcrumbJsonLd(
      path,
      [
        { name: "首頁", path: "/" },
        { name: "2026 八大 JUPAS 收生分數", path: INDEX_PATH },
        { name: name, path },
      ],
      locale,
    ),
  ]);

  const otherUnis = JUPAS_UNIVERSITY_IDS.filter((id) => id !== uniId).map((id) =>
    getJupasUniversityBundle(id),
  );

  return (
    <main className="min-h-screen bg-[var(--p-bg)] text-[var(--p-fg)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <SiteHeader locale={locale} compact />
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        <nav
          aria-label={t("麵包屑與語言切換")}
          className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--p-gray-300)] pb-4 text-sm text-[var(--p-secondary)]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Link href={localeHref("/", locale)} className="no-underline hover:underline">
              {t("首頁")}
            </Link>
            <span>/</span>
            <Link href={localeHref(INDEX_PATH, locale)} className="no-underline hover:underline">
              {t("2026 八大 JUPAS 收生分數")}
            </Link>
            <span>/</span>
            <span className="text-[var(--p-fg)]">{name}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={localeHref(path, otherLocale(locale))}
              className="underline underline-offset-4"
            >
              {locale === "tc" ? "简体" : "繁體"}
            </Link>
            <Link href={enPath} className="underline underline-offset-4">
              English
            </Link>
          </div>
        </nav>

        <header>
          <p className="m-0 font-mono text-xs uppercase tracking-wider text-[var(--p-secondary)]">
            {u.jupasPrefix}* · {t(`官方 2026 PDF 核實 · 核對日期：${JUPAS_SCORES_CHECKED_ON}`)}
          </p>
          <h1 className="m-0 mt-2 font-serif text-3xl font-bold leading-tight sm:text-4xl">
            {t(`2026 ${name}（${u.shortEn}）JUPAS 收生分數`)}
          </h1>
          <p className="m-0 mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
            {locale === "sc" ? u.noteSc : u.noteTc}
          </p>
        </header>

        {/* 核心指標卡 */}
        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-4">
            <p className="m-0 text-xs text-[var(--p-secondary)]">{t("2027 最低門檻")}</p>
            <p className="m-0 mt-1 font-mono text-2xl font-bold">{u.gerCode}</p>
          </div>
          <div className="rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-4">
            <p className="m-0 text-xs text-[var(--p-secondary)]">{t("收錄官方課程")}</p>
            <p className="m-0 mt-1 font-mono text-2xl font-bold">
              {bundle.meta.totalProgrammes}
              <span className="ml-1.5 text-xs font-normal text-[var(--p-secondary)]">
                ({bundle.meta.publishedNumericCount} {t("有數值")})
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-4">
            <p className="m-0 text-xs text-[var(--p-secondary)]">
              {t(`2026 ${metricLabel}範圍`)}
            </p>
            <p className="m-0 mt-1 font-mono text-2xl font-bold">{rangeText}</p>
          </div>
          <div className="rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-4">
            <p className="m-0 text-xs text-[var(--p-secondary)]">{t("官方核查文件")}</p>
            <a
              href={bundle.meta.sourcePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-sm font-semibold underline underline-offset-4"
            >
              {t("下載 2026 官方 PDF ↗")}
            </a>
          </div>
        </section>

        {warning && (
          <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm leading-6 text-[var(--p-fg)]">
            {warning}
          </p>
        )}

        <JupasScoresExplorerClient
          locale={locale}
          programmes={bundle.programmes}
          universities={summaries}
          lockedUniversity={uniId}
        />

        {/* 官方 PDF 脚注与弹性收生说明 */}
        <section className="mt-8 rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-5">
          <h2 className="m-0 font-serif text-lg font-bold">
            {t(`${u.shortEn} 彈性收生與官方統計附註`)}
          </h2>
          <p className="m-0 mt-2 text-sm leading-7 text-[var(--p-fg)]">
            <strong>{t("2027 彈性收生摘要：")}</strong>
            {locale === "sc" ? u.flexibleRuleSc : u.flexibleRuleTc}
          </p>
          {bundle.meta.footnotesEn.length > 0 && (
            <ul className="mb-0 mt-3 list-disc space-y-1.5 pl-5 text-xs leading-6 text-[var(--p-secondary)]">
              {bundle.meta.footnotesEn.slice(0, 6).map((note, idx) => (
                <li key={`${uniId}-fn-${idx}`}>{note}</li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
            <Link
              href={localeHref("/tools/dse-jupas-calculator", locale)}
              className="underline underline-offset-4"
            >
              {t("打開 2027 DSE 與 JUPAS 八大計分器 →")}
            </Link>
            <Link
              href={localeHref(INDEX_PATH, locale)}
              className="underline underline-offset-4"
            >
              {t("返回八大收生分數總庫 →")}
            </Link>
          </div>
        </section>

        {/* 其他 7 所大学 */}
        <section className="mt-8">
          <h2 className="m-0 font-serif text-lg font-bold">
            {t("切換查看其他 7 所資助大學")}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {otherUnis.map((ob) => (
              <Link
                key={ob.id}
                href={localeHref(`/jupas-scores/${ob.id}`, locale)}
                className="rounded-full border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-3.5 py-1.5 text-sm no-underline hover:bg-[var(--p-gray-100)]"
              >
                {getJupasUniversityName(ob.university, locale)} ({ob.meta.totalProgrammes})
              </Link>
            ))}
          </div>
        </section>

        <AdSlot placement="directory_mid" locale={locale} />

        <PartnerScenarioCard
          partnerId="hk-overseas-admissions"
          placement={`jupas_scores_${uniId}_partner`}
          pageType="tool"
          locale={locale}
          customHeadline={t(`${u.shortEn} 申請與海外大學雙軌升學合作席位`)}
          customSummary={t(
            "預留予收費透明、無保錄承諾的持牌升學諮詢機構，協助評估 JUPAS Band A 策略及英澳美大學並申。",
          )}
        />

        <AdmissionsAlertBox
          locale={locale}
          defaultStage="secondary"
          placement={`jupas_scores_${uniId}`}
          entryPage={canonical}
        />

        <ParentFaq items={uniFaqs} locale={locale} path={path} />
      </div>
      <SiteFooter locale={locale} />
    </main>
  );
}

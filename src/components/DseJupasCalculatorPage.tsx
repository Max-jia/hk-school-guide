import Link from "next/link";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ParentFaq, { type ParentQuestion } from "@/components/ParentFaq";
import AdSlot from "@/components/ads/AdSlot";
import PartnerScenarioCard from "@/components/monetization/PartnerScenarioCard";
import AdmissionsAlertBox from "@/components/monetization/AdmissionsAlertBox";
import DseJupasCalculatorClient from "@/components/DseJupasCalculatorClient";
import {
  DSE_JUPAS_CHECKED_ON,
  UGC_UNIVERSITIES,
} from "@/lib/dse-jupas";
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
  ORGANIZATION_ID,
  breadcrumbJsonLd,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";

const PATH = "/tools/dse-jupas-calculator";
const EN_PATH = "/en/tools/dse-jupas-calculator";

export function dseJupasMetadata(locale: Locale): Metadata {
  const title = L("2027 HKDSE 與 JUPAS 八大計分器及 332A 門檻診斷", locale);
  const description = L(
    `對照香港八大資助大學 2027 官方 JUPAS 收生文件（核對日 ${DSE_JUPAS_CHECKED_ON}）：即時換算傳統 7 分制與 8.5 星級加分制 Best 5／Best 6、檢核 332A33／332A22 門檻，並匯出 2027 DSE 放榜及改選日程 (.ics)。`,
    locale,
  );
  const canonical = localeHref(PATH, locale);
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        ...languageAlternates(PATH),
        en: EN_PATH,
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

export function DseJupasCalculatorPage({ locale }: { locale: Locale }) {
  const t = (s: string) => L(s, locale);
  const canonical = localeHref(PATH, locale);
  const url = `${SITE_URL}${canonical}`;

  const faqs: ParentQuestion[] = [
    {
      question: "2027 年香港八大哪些採用 8.5 星級加分制，哪些仍用傳統 7 分制？",
      answer:
        "按各校截至 2026-12-20 公布的 2027 官方 JUPAS 換算表：港大（HKU）、中大（CUHK，醫學 JS4501／JS4502 例外）、科大（HKUST）、理大（PolyU）及城大（CityUHK）採用 8.5 加分制（5**=8.5、5*=7、5=5.5）；浸大（HKBU）、嶺大（LU）及教大（EdUHK）採用傳統 7 分制（5**=7、5*=6、5=5）。",
    },
    {
      question: "公民與社會發展科「達標（Attained）」會計入 JUPAS 總分嗎？",
      answer:
        "不會。八大資助大學均要求公民科取得「達標（Attained）」（往屆通識科 2 級或以上一般獲視同替代），但公民科及過往通識科均不納入入學總分計算。",
    },
    {
      question: "332A33 與 332A22 有什麼分別？差 1 級是否完全無機會？",
      answer:
        "港大、中大、科大、理大、城大及浸大的通用最低入學要求為 332A33（兩科選修各須達 3 級）；嶺大與教大為 332A22（兩科選修各須達 2 級）。如僅單科差 1 級，部分大學設有彈性收生安排（通常須放 Band A 並滿足總分／摘星或面試條件），請務必核對各校最新官方條款。",
    },
    {
      question: "2027 年 HKDSE 放榜及 JUPAS 正式遴選放榜是哪一天？",
      answer:
        "按 JUPAS 官方《2027 Admissions Exercise Key Dates and Deadlines V1.1.pdf》，2027 年 HKDSE 將於 2027 年 7 月 14 日放榜（同日 15:00 至 7 月 16 日 15:00 開放改選志願），JUPAS 正式遴選（Main Round）結果於 2027 年 8 月 4 日 09:00 公布，留位費截止日為 8 月 5 日 17:00。",
    },
  ];

  const schema = jsonLdGraph(locale, [
    webPageJsonLd({
      path: PATH,
      title: "2027 HKDSE 與 JUPAS 八大計分器及 332A 門檻診斷",
      description: `官方核驗八大 2027 JUPAS 換分制與 332A 門檻診斷工具（核對日 ${DSE_JUPAS_CHECKED_ON}）。`,
      locale,
      mainEntity: { "@id": `${url}#application` },
    }),
    {
      "@type": "WebApplication",
      "@id": `${url}#application`,
      url,
      name: t("2027 HKDSE 與 JUPAS 八大計分器"),
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      provider: { "@id": ORGANIZATION_ID },
      inLanguage: LOCALE_META[locale].htmlLang,
    },
    breadcrumbJsonLd(
      PATH,
      [
        { name: "首頁", path: "/" },
        { name: "選校工具", path: "/tools" },
        { name: "DSE 與 JUPAS 計分器", path: PATH },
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
            <Link href={localeHref("/tools", locale)} className="no-underline hover:underline">
              {t("選校工具")}
            </Link>
            <span>/</span>
            <span className="text-[var(--p-fg)]">{t("DSE 與 JUPAS 計分器")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={localeHref(PATH, otherLocale(locale))}
              className="underline underline-offset-4"
            >
              {locale === "tc" ? "简体" : "繁體"}
            </Link>
            <Link href={EN_PATH} className="underline underline-offset-4">
              English
            </Link>
          </div>
        </nav>

        <header>
          <p className="m-0 font-mono text-xs uppercase tracking-wider text-[var(--p-secondary)]">
            {t(`八大官方招生處與 JUPAS PDF 核對 · 核對日期：${DSE_JUPAS_CHECKED_ON}`)}
          </p>
          <h1 className="m-0 mt-2 font-serif text-3xl font-bold leading-tight sm:text-4xl">
            {t("2027 HKDSE 與 JUPAS 八大計分器及 332A 門檻診斷")}
          </h1>
          <p className="m-0 mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
            {t(
              "一次對比香港八所教資會資助大學（UGC）2027 屆通用最低入學要求與官方換分制，同步估算傳統 7 分制與 8.5 星級加分制 Best 5／Best 6 總分，並可匯出 JUPAS 2027 官方關鍵日程 (.ics)。",
            )}
          </p>
        </header>

        <section
          aria-label={t("八大官方換算規則速覽")}
          className="my-6 rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-5"
        >
          <h2 className="m-0 font-serif text-lg font-bold">
            {t("2027 屆八大 JUPAS 核心規則速覽")}
          </h2>
          <ul className="mb-0 mt-3 list-disc space-y-1.5 pl-5 text-sm leading-7">
            <li>
              {t(
                "計分制分化：5 校採 8.5 星級加分制（HKU、CUHK*、HKUST、PolyU、CityUHK）；3 校採傳統 7 分制（HKBU、LU、EdUHK）。*CUHK 醫學兩課程（JS4501／JS4502）例外沿用 7 分制。",
              )}
            </li>
            <li>
              {t(
                "最低門檻：6 校要求 332A33（中、英 3、數 2、公民達標、兩選修各 3）；嶺大及教大為 332A22（兩選修各 2）。",
              )}
            </li>
            <li>
              {t(
                "2027 官方放榜節點：HKDSE 放榜 2027 年 7 月 14 日；改選截止 7 月 16 日 15:00；JUPAS 正式遴選結果 8 月 4 日 09:00。",
              )}
            </li>
          </ul>
        </section>

        <DseJupasCalculatorClient locale={locale} />

        <section
          aria-label={t("2026 八大官方 JUPAS 收生分數查詢")}
          className="mt-8 rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="m-0 font-serif text-lg font-bold">
                {t("查閱 2026 香港八大官方 JUPAS 收生分數（337 門課程）")}
              </h2>
              <p className="m-0 mt-1 text-sm text-[var(--p-secondary)]">
                {t("計好 Best 5／6 後，直接對照八大官方 2026 PDF 公布的課程中位數、分位數及科目權重：")}
              </p>
            </div>
            <Link
              href={localeHref("/jupas-scores", locale)}
              className="rounded-xl bg-[var(--p-fg)] px-4 py-2 text-sm font-medium text-[var(--p-bg)] no-underline hover:opacity-90"
            >
              {t("進入八大收生分數總庫 →")}
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {UGC_UNIVERSITIES.map((u) => (
              <Link
                key={u.id}
                href={localeHref(`/jupas-scores/${u.id}`, locale)}
                className="rounded-full border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-3 py-1 text-xs font-medium no-underline hover:bg-[var(--p-gray-200)]"
              >
                {locale === "sc" ? u.nameSc : u.nameTc} ({u.shortEn})
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-8 flex flex-wrap gap-4 text-sm font-medium">
          <Link
            href={localeHref("/lists/secondary-emi-dse-2026", locale)}
            className="underline underline-offset-4"
          >
            {t("查看全港 439 校中學 DSE 與授課語言透明度數據 →")}
          </Link>
          <Link
            href={localeHref("/tools/s1-discretionary-matcher", locale)}
            className="underline underline-offset-4"
          >
            {t("返回 2027 中一自行分配配對器 →")}
          </Link>
        </div>

        <AdSlot placement="tool_after_result" locale={locale} />

        <PartnerScenarioCard
          partnerId="hk-overseas-admissions"
          placement="dse_jupas_partner"
          pageType="tool"
          locale={locale}
          customHeadline={t("DSE／JUPAS 與海外大學雙線規劃合作席位")}
          customSummary={t(
            "預留予收費透明、無保錄承諾的持牌升學諮詢機構，協助中學生規劃 JUPAS 改選與英澳美大學並申路線。",
          )}
        />

        <AdmissionsAlertBox
          locale={locale}
          defaultStage="secondary"
          placement="dse_jupas_calculator"
          entryPage={canonical}
        />

        <ParentFaq items={faqs} locale={locale} path={PATH} />
      </div>
      <SiteFooter locale={locale} />
    </main>
  );
}

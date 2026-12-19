import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PartnerLink from "@/components/monetization/PartnerLink";
import SponsorInquiryLink from "@/components/monetization/SponsorInquiryLink";
import blogMeta from "@/content/blog-meta.json";
import { L, LOCALE_META, languageAlternates, localeHref, otherLocale, type Locale } from "@/lib/i18n";
import { PARTNER_CATALOG } from "@/lib/partners";
import { REPORT_COUNT } from "@/lib/report-count";
import {
  ORGANIZATION_ID,
  SITE_CONTACT_EMAIL,
  breadcrumbJsonLd,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";

const UPDATED_AT = "2026-12-19";

const panel = "rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] p-5 sm:p-7";
const mutedBox = "rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-5 sm:p-7";
const linkCls = "underline underline-offset-4 decoration-[var(--p-purple)] hover:decoration-2";

export function partnersMetadata(locale: Locale): Metadata {
  const path = "/partners";
  const tTitle = L("商務合作、贊助方案與 Media Kit", locale);
  const tDesc = L(
    `了解港學薈（hkschool.guide）香港升學與高才來港家庭受眾、${REPORT_COUNT} 份深度報告與開放研究資產、4 類合規合作席位及編輯獨立防火牆原則。`,
    locale,
  );
  const canonical = localeHref(path, locale);
  return {
    title: tTitle,
    description: tDesc,
    alternates: { canonical, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      siteName: L("港学荟", locale),
      title: tTitle,
      description: tDesc,
      url: canonical,
      locale: LOCALE_META[locale].ogLocale,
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

export function PartnersPage({ locale }: { locale: Locale }) {
  const t = (s: string) => L(s, locale);
  const path = "/partners";
  const blogCount = (blogMeta as unknown[]).length;
  const mailtoHref = `mailto:${SITE_CONTACT_EMAIL}?subject=${encodeURIComponent(
    t("【商務合作】hkschool.guide 合作查詢"),
  )}`;

  const schema = jsonLdGraph(locale, [
    {
      ...webPageJsonLd({
        path,
        title: "商務合作、贊助方案與 Media Kit",
        description: `港學薈（hkschool.guide）標準贊助與合規教育聯盟合作說明。`,
        locale,
      }),
      dateModified: UPDATED_AT,
      about: { "@id": ORGANIZATION_ID },
    },
    breadcrumbJsonLd(
      path,
      [
        { name: "首頁", path: "/" },
        { name: "商務合作", path },
      ],
      locale,
    ),
  ]);

  const assetStats = [
    { value: String(REPORT_COUNT), label: "單校深度研究報告（8 章結構化）" },
    { value: String(blogCount), label: "入學、校網與面試長文指南" },
    { value: "5 份", label: "原創公開數據專題（附 CSV / PDF）" },
    { value: "10+", label: "互動選校與學費計算工具" },
    { value: "300 個", label: "熱門屋苑小一校網詳情頁" },
    { value: "81 頁", label: "英文數據與地區指引中心（/en）" },
  ];

  const firewallRules = [
    "絕不售賣、交易或接受付費修改任何學校的平台參考評級、官方學額、DSE 升學統計、派位比例與收費紀錄。",
    "所有聯盟（Affiliate）或贊助（Sponsored）外鏈均於鄰近位置清楚標示「贊助合作／商業推廣」，並統一經 /go/[partner] 白名單中轉、附帶 rel=\"sponsored noopener noreferrer\"。",
    "不接受含「保證錄取」「虛假排位承諾」或未經合規備案的高風險教育、金融與移民中介投放。",
    "最新訪問量、受眾地區分布與查詢熱度於正式洽談時可提供 GA4 與 Google Search Console 實測匯出截圖，不在公開頁誇大或虛構流量數字。",
  ];

  return (
    <main className="min-h-screen bg-[var(--p-bg)] text-[var(--p-fg)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <SiteHeader locale={locale} compact />
      <article className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--p-gray-300)] pb-4 text-sm text-[var(--p-secondary)]">
          <nav aria-label={t("麵包屑")} className="flex flex-wrap items-center gap-2">
            <a href={localeHref("/", locale)} className="no-underline hover:underline">
              {t("首頁")}
            </a>
            <span>/</span>
            <span className="text-[var(--p-fg)]">{t("商務合作")}</span>
          </nav>
          <a href={localeHref(path, otherLocale(locale))} className={linkCls}>
            {locale === "tc" ? "简体" : "繁體"}
          </a>
        </div>

        <header className="mb-10">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--p-secondary)]">
            {t(`港學薈 · Media Kit 與合作規範｜更新日期：${UPDATED_AT}`)}
          </p>
          <h1 className="font-serif text-3xl font-bold leading-tight sm:text-5xl">
            {t("商務合作與合規贊助方案")}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[var(--p-secondary)]">
            {t("連接正在決策 PN、K1、小一、中一升學與跨境安家的香港本地及內地高才家庭。我們以嚴格的編輯獨立性為前提，開放少量高匹配度的工具頁、公開數據專題與放榜提醒簡報合作席位。")}
          </p>
          <div className="mt-5">
            <SponsorInquiryLink
              href={mailtoHref}
              locale={locale}
              placement="partners_hero"
              className="inline-flex min-h-11 items-center rounded-lg bg-[var(--p-fg)] px-5 py-2.5 text-sm font-semibold text-[var(--p-bg)] no-underline hover:opacity-90"
            >
              {t("聯絡洽談合作 →")}
            </SponsorInquiryLink>
          </div>
        </header>

        <section className={panel} aria-labelledby="partners-assets-title">
          <h2 id="partners-assets-title" className="font-serif text-2xl font-bold">
            <span className="mr-3 font-mono text-sm text-[var(--p-secondary)]">01</span>
            {t("核心受眾與已核驗平台資產")}
          </h2>
          <p className="mt-3 leading-8 text-[var(--p-secondary)]">
            {t("主要訪客為正積極比較學校語言、學費總帳、小一校網與中一面試撞期的家長群體，涵蓋香港本地精英升學家庭、以及透過高才通／優才計劃來港規劃子女插班與租房的內地家庭。以下為站內當前已上線並持續維護的真實資產：")}
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {assetStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-3.5"
              >
                <dt className="text-xs leading-5 text-[var(--p-secondary)]">
                  {t(stat.label)}
                </dt>
                <dd className="m-0 mt-1 font-serif text-2xl font-bold text-[var(--p-fg)]">
                  {t(stat.value)}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={`mt-5 ${panel}`} aria-labelledby="partners-slots-title">
          <h2 id="partners-slots-title" className="font-serif text-2xl font-bold">
            <span className="mr-3 font-mono text-sm text-[var(--p-secondary)]">02</span>
            {t("開放中的 4 類標準合作席位")}
          </h2>
          <p className="mt-3 leading-8 text-[var(--p-secondary)]">
            {t("支援工具結果頁延伸卡片冠名、年度公開數據專題聯合贊助、2027/28 放榜提醒電郵簡報贊助，以及透明合規的 CPA／CPL 聯盟合作。目前所有席位均處於開放洽談階段：")}
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {PARTNER_CATALOG.map((slot) => (
              <div
                key={slot.id}
                className="flex flex-col rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[var(--p-secondary)]">
                    {t(slot.categoryLabel)}
                  </span>
                  <span className="rounded-full border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-2.5 py-0.5 text-[11px] font-semibold">
                    {t(slot.status === "active" ? "合作中" : "開放洽談")}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-lg font-bold">{t(slot.name)}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-[var(--p-secondary)]">
                  {t(slot.summary)}
                </p>
                <p className="mt-3 text-xs leading-5 text-[var(--p-secondary)]">
                  <strong>{t("建議場景：")}</strong>
                  {t(slot.recommendedPages)}
                </p>
                <div className="mt-3">
                  <PartnerLink
                    partnerId={slot.id}
                    category={slot.category}
                    placement="partners_catalog"
                    pageType="partners"
                    locale={locale}
                    className={`text-sm font-semibold ${linkCls}`}
                  >
                    {t("申請或預覽此合作席位 →")}
                  </PartnerLink>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={`mt-5 ${panel}`} aria-labelledby="partners-firewall-title">
          <h2 id="partners-firewall-title" className="font-serif text-2xl font-bold">
            <span className="mr-3 font-mono text-sm text-[var(--p-secondary)]">03</span>
            {t("不可逾越的編輯防火牆（Editorial Firewall）")}
          </h2>
          <ul className="mt-4 space-y-3 pl-5 text-sm leading-7 text-[var(--p-secondary)] sm:text-base">
            {firewallRules.map((rule) => (
              <li key={rule}>{t(rule)}</li>
            ))}
          </ul>
        </section>

        <section
          id="inquiry"
          className={`mt-6 scroll-mt-24 ${mutedBox}`}
          aria-labelledby="partners-inquiry-title"
        >
          <h2 id="partners-inquiry-title" className="font-serif text-xl font-bold">
            {t("商務查詢聯絡方式")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--p-secondary)]">
            {t("請寄信至官方聯絡電郵，並於內文簡要說明以下資訊，我們將在核查合規資質後回覆報價與 GA4／GSC 實測數據摘要：")}
          </p>
          <p className="mt-3 text-base font-semibold">
            <SponsorInquiryLink
              href={mailtoHref}
              locale={locale}
              placement="partners_inquiry_box"
              className={linkCls}
            >
              {SITE_CONTACT_EMAIL}
            </SponsorInquiryLink>
          </p>
          <p className="mt-4 rounded-lg border border-[var(--p-gray-300)] bg-[var(--p-bg)] p-4 text-sm leading-7">
            {t("合作查詢範本：機構名稱與官方網站［　］；擬合作類別／席位［　］；目標學段或地區［　］；預計檔期與預算範圍［　］；相關牌照或教育服務合規說明［　］。")}
          </p>
        </section>
      </article>
      <SiteFooter locale={locale} />
    </main>
  );
}

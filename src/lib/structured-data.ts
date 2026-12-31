import { L, LOCALE_META, localeHref, type Locale } from "./i18n";
import { SITE_URL } from "./seo";

type JsonLdNode = Record<string, unknown>;

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SITE_CONTACT_EMAIL = "jiayongchun001@gmail.com";

// These are collections of our datasets, not profile pages for the publisher.
export const EDUCATION_DATA_CATALOGS = [
  {
    platform: "Kaggle",
    name: "Hong Kong Education Open Data 2026/27",
    url: "https://www.kaggle.com/datasets/maxiaojia001/hong-kong-education-open-data-202627",
  },
  {
    platform: "Hugging Face",
    name: "Hong Kong Education Open Datasets (2026/27)",
    url: "https://huggingface.co/datasets/jiayongchun001/hk-education-open-data-2026",
  },
] as const;

/** Only confirmed organization profiles belong in sameAs. */
export function orgSameAsUrls(): string[] {
  const profiles = new Set<string>();
  for (const value of (process.env.NEXT_PUBLIC_ORG_SAME_AS ?? "").split(",")) {
    const url = value.trim();
    if (!url.startsWith("https://") || !URL.canParse(url)) continue;
    const parsed = new URL(url);
    if (parsed.username || parsed.password) continue;
    if (EDUCATION_DATA_CATALOGS.some((c) => c.url === parsed.origin + parsed.pathname.replace(/\/+$/, ""))) continue;
    profiles.add(url);
  }
  return [...profiles];
}

// Match only the six research series actually present in both collections.
const catalogPages = new Set([
  "/lists/secondary-emi-dse-2026",
  "/lists/kg-closures-vacancies",
  "/lists/primary-fee-changes",
  "/lists/p1-allocation-2025",
  "/tools/international-school-fees",
  "/jupas-scores",
  "/en/datasets/secondary-emi-dse-2026",
  "/en/datasets/kg-closures-vacancies",
  "/en/datasets/primary-fee-changes",
  "/en/datasets/p1-allocation-2025",
  "/en/datasets/international-school-fees-2026",
  "/en/jupas-scores",
]);

export function isCatalogDataset(path: string) {
  return catalogPages.has(path);
}

export function datasetCatalogs(path: string) {
  if (!isCatalogDataset(path)) return undefined;
  return EDUCATION_DATA_CATALOGS.map(({ name, url }) => ({
    "@type": "DataCatalog",
    "@id": url,
    name,
    url,
    creator: { "@id": ORGANIZATION_ID },
  }));
}

export function siteEntityNodes(locale: Locale): JsonLdNode[] {
  const sameAs = orgSameAsUrls();
  return [
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: L("港学荟", locale),
      alternateName: [locale === "tc" ? "港学荟" : "港學薈", "HK School Guide"],
      url: SITE_URL,
      publishingPrinciples: `${SITE_URL}${localeHref("/about/data-methodology", locale)}`,
      ...(sameAs.length ? { sameAs } : {}),
      logo: {
        "@type": "ImageObject",
        "@id": `${SITE_URL}/#logo`,
        url: `${SITE_URL}/brand/site-mark.png`,
        width: 512,
        height: 512,
        caption: L("港学荟", locale),
      },
      description: L("整理香港学校资料、升学路线和择校工具，供家长核对公开信息和规划下一步。", locale),
      areaServed: {
        "@type": "Place",
        name: L("香港特別行政區", locale),
      },
      correctionsPolicy: `${SITE_URL}${localeHref("/about/data-methodology#corrections", locale)}`,
      email: SITE_CONTACT_EMAIL,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "editorial corrections",
        email: SITE_CONTACT_EMAIL,
        url: `${SITE_URL}${localeHref("/contact", locale)}`,
        availableLanguage: ["zh-Hant", "zh-Hans", "en"],
      },
      knowsAbout: [
        L("香港幼稚园、小学与中学资料", locale),
        "DSE",
        "IB",
        "A-Level",
        L("小一入学与校网", locale),
      ],
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: L("港学荟", locale),
      alternateName: [locale === "tc" ? "港学荟" : "港學薈", "hkschool.guide"],
      url: SITE_URL,
      description: L("把香港教育局公开数据做成看得懂的视觉内容：学校报告、择校工具、面试题库、热文与趋势。", locale),
      publisher: { "@id": ORGANIZATION_ID },
      inLanguage: [LOCALE_META.tc.htmlLang, LOCALE_META.sc.htmlLang, "en"],
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}${localeHref("/schools/primary/directory", locale)}?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

/** Paths are unprefixed internal paths; localize once at the output boundary. */
export function breadcrumbJsonLd(
  path: string,
  items: { name: string; path: string }[],
  locale: Locale,
): JsonLdNode {
  const pageUrl = `${SITE_URL}${localeHref(path, locale)}`;
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: L(item.name, locale),
      item: `${SITE_URL}${localeHref(item.path, locale)}`,
    })),
  };
}

export function webPageJsonLd({
  path,
  title,
  description,
  locale,
  type = "WebPage",
  mainEntity,
}: {
  path: string;
  title: string;
  description?: string;
  locale: Locale;
  type?: "WebPage" | "CollectionPage" | "AboutPage" | "ContactPage";
  mainEntity?: { "@id": string };
}): JsonLdNode {
  const pageUrl = `${SITE_URL}${localeHref(path, locale)}`;
  return {
    "@type": type,
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: L(title, locale),
    description: description ? L(description, locale) : undefined,
    inLanguage: LOCALE_META[locale].htmlLang,
    publisher: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity,
    ...(path !== "/" ? { breadcrumb: { "@id": `${pageUrl}#breadcrumb` } } : {}),
  };
}

export function datasetJsonLd({
  path,
  name,
  description,
  locale,
  dateModified,
  temporalCoverage,
  variableMeasured,
  distributions,
}: {
  path: string;
  name: string;
  description: string;
  locale: Locale;
  dateModified: string;
  temporalCoverage: string;
  variableMeasured?: string[];
  distributions: {
    name: string;
    contentUrl: string;
    encodingFormat: string;
  }[];
}): JsonLdNode {
  const pageUrl = `${SITE_URL}${localeHref(path, locale)}`;
  return {
    "@type": "Dataset",
    "@id": `${pageUrl}#dataset`,
    url: pageUrl,
    name: L(name, locale),
    description: L(description, locale),
    inLanguage: LOCALE_META[locale].htmlLang,
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by-nc/4.0/",
    dateModified,
    // Express school-year ranges as ISO year intervals without inventing dates.
    temporalCoverage: temporalCoverage.replace(/^(\d{4})(?:\/\d{4})?–(?:\d{4}\/)?(\d{4})$/, "$1/$2"),
    includedInDataCatalog: datasetCatalogs(path),
    spatialCoverage: {
      "@type": "Place",
      name: L("香港特別行政區", locale),
    },
    creator: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
    ...(variableMeasured?.length
      ? { variableMeasured: variableMeasured.map((item) => L(item, locale)) }
      : {}),
    distribution: distributions.map((item) => ({
      "@type": "DataDownload",
      name: L(item.name, locale),
      encodingFormat: item.encodingFormat,
      contentUrl: `${SITE_URL}${item.contentUrl}`,
    })),
  };
}

/** Include named site entities in each document so publisher references resolve locally. */
export function jsonLdGraph(locale: Locale, nodes: JsonLdNode[]) {
  return { "@context": "https://schema.org", "@graph": [...siteEntityNodes(locale), ...nodes] };
}

/** Keep content containing a literal closing script tag inside the JSON string. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

import type { Metadata } from "next";
import districtsJson from "@/content/districts.json";
import secondaryJson from "@/content/secondary-emi-dse-2026.json";
import kgJson from "@/content/kg-closures-vacancies.json";
import feeJson from "@/content/primary-fee-history.json";
import p1HistoryJson from "@/content/p1-allocation-history.json";
import p1NetsJson from "@/content/p1-nets.json";
import { SITE_URL } from "./seo";
import { ORGANIZATION_ID, WEBSITE_ID, datasetCatalogs, orgSameAsUrls } from "./structured-data";

export type EnDistrictMeta = {
  slug: string;
  zh: string;
  en: string;
  blurb: string;
};

export type EnSecondaryDistrict = {
  slug: string;
  zh: string;
  en: string;
  total: number;
  s1Classes: number;
  dssCount: number;
  govCount: number;
  aidedCount: number;
  emiMath: number;
  emiMathPct: number;
  mixMath: number;
  cmiMath: number;
  emiOrMixPct: number;
  hasExam: number;
  hasExamPct: number;
  degreeEnrolled: number;
  degreeEnrolledPct: number;
  pending: number;
  districtArticleSlug: string;
};

export type EnKgDistrict = {
  slug: string;
  zh: string;
  en: string;
  closures: {
    "2020_21": number;
    "2021_22": number;
    "2022_23": number;
    "2023_24": number;
    "2024_25": number;
    fiveYearTotal: number;
  };
  enrolment2025: {
    accommodation: number;
    enrolment: number;
    unused: number;
    unusedPct: number;
    localAccommodation: number;
    localEnrolment: number;
    nonLocalAccommodation: number;
    nonLocalEnrolment: number;
  };
  vacancy2024_25: { total: number; k1Y: number; k1YPct: number };
  vacancy2025_26: { total: number; k1Y: number; k1YPct: number };
  vacancy2026_27: {
    total: number;
    k1Y: number;
    k1P: number;
    k1N: number;
    k1YPct: number;
    k2Y: number;
    k3Y: number;
    anyY: number;
    anyYPct: number;
  };
};

export type EnNetPartBRow = {
  net: number;
  typeA: number;
  typeB: number;
  discretionarySubtotal: number;
  unrestrictedTop3: number;
  homeNetTop3: number;
  homeNet4to10: number;
  homeNetBeyond10: number;
  centralSubtotal: number;
  totalAllocated: number;
};

export type EnPrimaryNetSchool = {
  net: string;
  no: string;
  name: string;
  name_en: string;
  finance: string;
  gender: string;
  quota: number;
  through_train: string;
  language: string;
};

export const DISTRICT_NET_MAP: Record<string, { p1Nets: string[]; s1Net: string }> = {
  "central-western": { p1Nets: ["11"], s1Net: "HK1" },
  "wan-chai": { p1Nets: ["12"], s1Net: "HK2" },
  eastern: { p1Nets: ["14", "16"], s1Net: "HK3" },
  southern: { p1Nets: ["18"], s1Net: "HK4" },
  "yau-tsim-mong": { p1Nets: ["31", "32"], s1Net: "KL1" },
  "sham-shui-po": { p1Nets: ["40"], s1Net: "KL2" },
  "kowloon-city": { p1Nets: ["34", "35", "41"], s1Net: "KL3" },
  "wong-tai-sin": { p1Nets: ["43", "45"], s1Net: "KL4" },
  "kwun-tong": { p1Nets: ["46", "48"], s1Net: "KL5" },
  "kwai-tsing": { p1Nets: ["64", "65", "66"], s1Net: "NT1" },
  "tsuen-wan": { p1Nets: ["62"], s1Net: "NT2" },
  "tuen-mun": { p1Nets: ["70", "71"], s1Net: "NT3" },
  "yuen-long": { p1Nets: ["72", "73", "74"], s1Net: "NT4" },
  north: { p1Nets: ["80", "81", "83"], s1Net: "NT5" },
  "tai-po": { p1Nets: ["84"], s1Net: "NT6" },
  "sha-tin": { p1Nets: ["88", "89", "91"], s1Net: "NT7" },
  "sai-kung": { p1Nets: ["95"], s1Net: "NT8" },
  islands: { p1Nets: ["96", "97", "98", "99"], s1Net: "NT9" },
};

export const EN_DISTRICTS = districtsJson as EnDistrictMeta[];

const SECONDARY_SCOPE_EN: Record<string, { label: string; note: string }> = {
  "學士入讀人數或比例": {
    label: "Actual Bachelor's Degree Enrolment",
    note: "Verified percentage or headcount of graduates actually enrolled in bachelor's degree programmes (distinct from university offers).",
  },
  "取錄或升學意向": {
    label: "Offers / Further Study Intentions",
    note: "JUPAS or tertiary offers, intentions, or overall post-secondary destination figures rather than verified degree enrolment.",
  },
  "分科成績或達標率": {
    label: "Subject-Level DSE Pass / Attainment Rates",
    note: "Cohort subject pass percentages or Level 3+/4+/5+ rates published in school reports.",
  },
  "畢業去向分布": {
    label: "Graduate Destination Breakdown",
    note: "Broad post-S6 progression shares (degree, sub-degree, non-local study) without uniform bachelor's enrolment rates.",
  },
  "個別例子或跨屆資料": {
    label: "Individual Highlights / Multi-Year Aggregates",
    note: "Selected graduate examples or multi-cohort summaries without a single-cohort schoolwide rate.",
  },
  "較早屆別": {
    label: "Earlier Cohort Only",
    note: "School report only contains pre-2025 cohort public exam or destination figures.",
  },
  "尚待補證": {
    label: "Pending Primary Verification",
    note: "Review of public profiles and school websites did not locate a verifiable single-cohort exam/progression table.",
  },
};

const FEE_UNIT_EN: Record<string, string> = {
  "本地部": "Local Stream",
  "國際部": "International Stream",
  "英文小學部": "English Primary Section",
  "國際小學部": "International Primary Section",
  "非本地課程": "Non-local curriculum",
  "G1–6 課程": "Grades 1–6",
};

const FINANCE_EN: Record<string, string> = {
  "官立": "Government",
  "資助": "Aided",
};

const GENDER_EN: Record<string, string> = {
  "男女校": "Co-ed",
  "男校": "Boys",
  "女校": "Girls",
};

const LANG_EN: Record<string, string> = {
  "中文": "Chinese (CMI)",
  "英文": "English (EMI)",
  "中英文": "Chinese & English",
};

const THROUGH_TRAIN_EN: Record<string, string> = {
  "一條龍": "Through-train",
  "直屬": "Direct Feeder",
  "聯繫": "Nominated / Linked",
};

const SHORT_SUFFIX_TOKENS = new Set([
  "DC",
  "GT",
  "PKC",
  "VSA",
  "LMC",
  "HKUGA",
  "WKF",
  "DBS",
  "DBSPD",
  "SPCCPS",
  "DGJS",
  "ISF",
]);

function toTitleCaseSchoolName(raw: string): string {
  // Trim any trailing Chinese aliases or internal search tokens appended to search strings.
  const beforeCjk = raw.split(/[\u4e00-\u9fff]/)[0]?.trim() ?? "";
  const tokens = beforeCjk.split(/\s+/).filter(Boolean);
  while (tokens.length > 2 && SHORT_SUFFIX_TOKENS.has(tokens[tokens.length - 1])) {
    tokens.pop();
  }
  const smallWords = new Set(["AND", "OF", "THE", "IN", "FOR", "AT"]);
  return tokens
    .map((word, idx) => {
      if (["HKUGA", "ELCHK", "KKCA", "G.T."].includes(word)) return word;
      if (idx > 0 && smallWords.has(word)) return word.toLowerCase();
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

function medianOf(nums: number[]): number {
  if (!nums.length) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export function findDistrictByNet(net: number | string): EnDistrictMeta | undefined {
  const netStr = String(net);
  const slug = Object.entries(DISTRICT_NET_MAP).find(([, info]) => info.p1Nets.includes(netStr))?.[0];
  return slug ? EN_DISTRICTS.find((d) => d.slug === slug) : undefined;
}

export function getEnSecondaryDataset() {
  const summary = secondaryJson.summary;
  const districts = secondaryJson.districts as EnSecondaryDistrict[];
  const zeroDssDistrictsEn = summary.districtsWithZeroDss
    .map((zh) => EN_DISTRICTS.find((d) => d.zh === zh)?.en ?? zh);
  const scopeBreakdown = summary.scopeBreakdown.map((item) => ({
    zhScope: item.scope,
    label: EN_SCOPE_FALLBACK(item.scope).label,
    note: EN_SCOPE_FALLBACK(item.scope).note,
    count: item.count,
    pct: item.pct,
  }));
  return {
    meta: secondaryJson.meta,
    summary: { ...summary, zeroDssDistrictsEn },
    scopeBreakdown,
    districts,
  };
}

function EN_SCOPE_FALLBACK(scope: string) {
  return (
    SECONDARY_SCOPE_EN[scope] ?? {
      label: scope,
      note: "Official disclosure tier in school profile/annual report.",
    }
  );
}

export function getEnKgDataset() {
  const yearly = kgJson.yearly;
  const firstYear = yearly[0];
  const latestYear = yearly[yearly.length - 1];
  const districts = kgJson.districts as EnKgDistrict[];
  const totalClosuresFiveYr = districts.reduce((sum, d) => sum + d.closures.fiveYearTotal, 0);
  return {
    meta: kgJson.meta,
    yearly,
    firstYear,
    latestYear,
    totalClosuresFiveYr,
    vacancySnapshots: kgJson.vacancySnapshots,
    districts,
  };
}

export type EnFeeRowSummary = {
  id: string;
  englishName: string;
  chineseName: string;
  kindEn: "DSS" | "Private";
  unitEn: string;
  fee2022: number | null;
  fee2026: number | null;
  certificateUrl: string;
  reference2022: boolean;
  referenceChange: boolean;
  fourYearDelta: number | null;
  fourYearPct: number | null;
};

export function getEnFeeDataset() {
  const rows = feeJson.rows;
  const uniqueSchoolCount = new Set(rows.map((r) => r.id)).size;
  const normalized: EnFeeRowSummary[] = rows.map((r) => {
    const f22 = typeof r.cells[0]?.[0] === "number" ? r.cells[0][0] : null;
    // An undated current price cannot be assigned to the 2026/27 intake.
    const f26 = typeof r.cells[4]?.[0] === "number" && r.cells[4][1] !== "現行價"
      ? r.cells[4][0] : null;
    return {
      id: r.id,
      englishName: toTitleCaseSchoolName(r.search || r.name) || r.name,
      chineseName: r.name,
      kindEn: r.kind === "直資" ? "DSS" : "Private",
      unitEn: FEE_UNIT_EN[r.unit] ?? r.unit,
      fee2022: f22,
      fee2026: f26,
      certificateUrl: String(r.cells[4][2] ?? ""),
      reference2022: ["概覽", "存檔參考"].includes(String(r.cells[0][1])),
      fourYearDelta: r.span?.delta ?? null,
      fourYearPct: r.span?.pct ?? null,
      referenceChange: r.span?.reference ?? false,
    };
  });

  const dssRows = normalized.filter((r) => r.kindEn === "DSS");
  const privRows = normalized.filter((r) => r.kindEn === "Private");
  const dssFees26 = dssRows.map((r) => r.fee2026).filter((v): v is number => v !== null);
  const privFees26 = privRows.map((r) => r.fee2026).filter((v): v is number => v !== null);

  return {
    dssSchedule: feeJson.dss,
    totalRows: normalized.length,
    uniqueSchoolCount,
    uniqueDssCount: new Set(dssRows.map((r) => r.id)).size,
    uniquePrivateCount: new Set(privRows.map((r) => r.id)).size,
    privateRows: privRows.length,
    missing2026Count: normalized.filter((r) => r.fee2026 === null).length,
    dss2026: {
      verifiedRows: dssFees26.length,
      median: medianOf(dssFees26),
      min: Math.min(...dssFees26),
      max: Math.max(...dssFees26),
    },
    private2026: {
      verifiedRows: privFees26.length,
      median: medianOf(privFees26),
      min: Math.min(...privFees26),
      max: Math.max(...privFees26),
    },
    rowsSortedByFeeDesc: normalized
      .filter((r) => r.fee2026 !== null)
      .sort((a, b) => (b.fee2026 ?? 0) - (a.fee2026 ?? 0)),
    dssSortedDesc: dssRows
      .filter((r) => r.fee2026 !== null)
      .sort((a, b) => (b.fee2026 ?? 0) - (a.fee2026 ?? 0)),
  };
}

export function getEnP1Dataset() {
  const systemTotals = p1HistoryJson.systemTotals;
  const rows25 = p1HistoryJson.netResultsByYear["2025"] as EnNetPartBRow[];
  const rows24 = p1HistoryJson.netResultsByYear["2024"] as EnNetPartBRow[];
  const map24 = new Map(rows24.map((r) => [r.net, r]));

  const netRows = rows25.map((r25) => {
    const r24 = map24.get(r25.net);
    const partBTotal25 = r25.homeNetTop3 + r25.homeNet4to10 + r25.homeNetBeyond10;
    const top3Pct25 = partBTotal25 ? Number(((r25.homeNetTop3 / partBTotal25) * 100).toFixed(1)) : 0;
    const partBTotal24 = r24 ? r24.homeNetTop3 + r24.homeNet4to10 + r24.homeNetBeyond10 : 0;
    const top3Pct24 = r24 && partBTotal24 ? Number(((r24.homeNetTop3 / partBTotal24) * 100).toFixed(1)) : 0;
    const district = findDistrictByNet(r25.net);
    return {
      net: r25.net,
      districtEn: district?.en ?? "Hong Kong",
      districtSlug: district?.slug ?? "",
      partBTotal25,
      homeNetTop3: r25.homeNetTop3,
      homeNet4to10: r25.homeNet4to10,
      homeNetBeyond10: r25.homeNetBeyond10,
      top3Pct25,
      top3Pct24,
      yoyPpDelta: Number((top3Pct25 - top3Pct24).toFixed(1)),
      totalAllocated25: r25.totalAllocated,
    };
  });

  const totals25 = netRows.reduce(
    (acc, r) => {
      acc.partBTotal += r.partBTotal25;
      acc.top3 += r.homeNetTop3;
      acc.r4to10 += r.homeNet4to10;
      acc.beyond10 += r.homeNetBeyond10;
      return acc;
    },
    { partBTotal: 0, top3: 0, r4to10: 0, beyond10: 0 },
  );

  return {
    meta: p1HistoryJson.meta,
    systemTotals,
    latestSystem: systemTotals[systemTotals.length - 1],
    firstSystem: systemTotals[0],
    totals25: {
      ...totals25,
      top3Pct: Number(((totals25.top3 / totals25.partBTotal) * 100).toFixed(1)),
    },
    netRows,
  };
}

export function getEnOverviewStats() {
  const sec = getEnSecondaryDataset();
  const kg = getEnKgDataset();
  const fee = getEnFeeDataset();
  const p1 = getEnP1Dataset();
  return {
    secondary: sec.summary,
    kindergarten: {
      firstYear: kg.firstYear,
      latestYear: kg.latestYear,
      totalClosuresFiveYr: kg.totalClosuresFiveYr,
      v26: kg.vacancySnapshots["2026_27"],
    },
    primaryFees: {
      uniqueSchoolCount: fee.uniqueSchoolCount,
      totalRows: fee.totalRows,
      dssRecords: fee.dss2026.verifiedRows,
      privateRecords: fee.private2026.verifiedRows,
      privateRows: fee.privateRows,
      dssMedian2026: fee.dss2026.median,
      privateMedian2026: fee.private2026.median,
    },
    p1Allocation: {
      totalAllocated2025: p1.latestSystem.totalAllocated,
      partBTotal2025: p1.totals25.partBTotal,
      partBTop3Pct2025: p1.totals25.top3Pct,
      netsCount: p1.netRows.length,
      poaRosterSchools: p1NetsJson.meta.total_schools,
    },
  };
}

export function getEnDistrictDetail(slug: string) {
  const district = EN_DISTRICTS.find((d) => d.slug === slug);
  if (!district) return undefined;
  const nets = DISTRICT_NET_MAP[slug] ?? { p1Nets: [], s1Net: "" };
  const sec = (secondaryJson.districts as EnSecondaryDistrict[]).find((d) => d.slug === slug);
  const kg = (kgJson.districts as EnKgDistrict[]).find((d) => d.slug === slug);
  const p1 = getEnP1Dataset();
  const districtNetResults = p1.netRows.filter((row) => nets.p1Nets.includes(String(row.net)));

  const rawNets = p1NetsJson.nets as { net: string; schools: EnPrimaryNetSchool[] }[];
  const primarySchools = rawNets
    .filter((block) => nets.p1Nets.includes(block.net))
    .flatMap((block) =>
      block.schools.map((s) => ({
        net: block.net,
        no: s.no,
        nameEn: s.name_en,
        nameZh: s.name,
        financeEn: FINANCE_EN[s.finance] ?? s.finance,
        genderEn: GENDER_EN[s.gender] ?? s.gender,
        quota: s.quota,
        languageEn: LANG_EN[s.language] ?? s.language,
        throughTrainEn: s.through_train ? (THROUGH_TRAIN_EN[s.through_train] ?? s.through_train) : "Standard",
      })),
    );

  return {
    district,
    nets,
    sec,
    kg,
    districtNetResults,
    primarySchools,
  };
}

// ── English Metadata & Schema.org Builders ───────────────────────────────────

export function enPageMetadata({
  path,
  title,
  description,
  ogImage = "/og-home.png",
  type = "website",
  languages,
}: {
  path: string;
  title: string;
  description: string;
  ogImage?: string;
  type?: "website" | "article";
  languages?: Record<string, string>;
}): Metadata {
  return {
    title,
    description,
    alternates: languages ? { canonical: path, languages } : { canonical: path },
    openGraph: {
      type,
      siteName: "HK School Guide (hkschool.guide)",
      title,
      description,
      url: path,
      locale: "en_HK",
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

type JsonLdNode = Record<string, unknown>;

export function enSiteEntityNodes(): JsonLdNode[] {
  const sameAs = orgSameAsUrls();
  return [
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: "HK School Guide (hkschool.guide)",
      alternateName: ["港學薈", "港学荟", "hkschool.guide"],
      url: SITE_URL,
      publishingPrinciples: `${SITE_URL}/about/data-methodology`,
      ...(sameAs.length ? { sameAs } : {}),
      logo: {
        "@type": "ImageObject",
        "@id": `${SITE_URL}/#logo`,
        url: `${SITE_URL}/brand/site-mark.png`,
        width: 512,
        height: 512,
        caption: "HK School Guide",
      },
      description:
        "Independent Hong Kong education open-data platform compiling official EDB, CHSC and school annual report records with zero paid listings or fabricated Band rankings.",
      areaServed: {
        "@type": "Place",
        name: "Hong Kong Special Administrative Region",
      },
      correctionsPolicy: `${SITE_URL}/about/data-methodology#corrections`,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "editorial corrections",
        url: `${SITE_URL}/contact`,
        availableLanguage: ["en", "zh-Hant", "zh-Hans"],
      },
      knowsAbout: [
        "Hong Kong Primary One Admission (POA)",
        "Hong Kong Secondary School Places Allocation (SSPA)",
        "English as Medium of Instruction (EMI) Secondary Schools",
        "DSS & Private School Tuition Fees",
        "Kindergarten Vacancies in Hong Kong",
      ],
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: "HK School Guide",
      alternateName: ["hkschool.guide", "港學薈"],
      url: SITE_URL,
      publisher: { "@id": ORGANIZATION_ID },
      inLanguage: ["en", "zh-Hant-HK", "zh-Hans"],
    },
  ];
}

export function enJsonLdGraph(nodes: JsonLdNode[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [...enSiteEntityNodes(), ...nodes],
  };
}

export function enBreadcrumbJsonLd(
  path: string,
  items: { name: string; path: string }[],
): JsonLdNode {
  const pageUrl = `${SITE_URL}${path}`;
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function enDatasetJsonLd({
  path,
  name,
  description,
  dateModified,
  temporalCoverage,
  variableMeasured,
  distributions,
}: {
  path: string;
  name: string;
  description: string;
  dateModified: string;
  temporalCoverage: string;
  variableMeasured: string[];
  distributions: { name: string; contentUrl: string; encodingFormat: string }[];
}): JsonLdNode {
  const pageUrl = `${SITE_URL}${path}`;
  return {
    "@type": "Dataset",
    "@id": `${pageUrl}#dataset`,
    url: pageUrl,
    name,
    description,
    inLanguage: "en",
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by-nc/4.0/",
    dateModified,
    temporalCoverage,
    includedInDataCatalog: datasetCatalogs(path),
    spatialCoverage: {
      "@type": "Place",
      name: "Hong Kong Special Administrative Region",
    },
    creator: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
    variableMeasured,
    distribution: distributions.map((d) => ({
      "@type": "DataDownload",
      name: d.name,
      encodingFormat: d.encodingFormat,
      contentUrl: `${SITE_URL}${d.contentUrl}`,
    })),
  };
}

export function enArticleJsonLd({
  path,
  headline,
  description,
  datePublished,
  dateModified,
  image = "/og-home.png",
}: {
  path: string;
  headline: string;
  description: string;
  datePublished: string;
  dateModified: string;
  image?: string;
}): JsonLdNode {
  const pageUrl = `${SITE_URL}${path}`;
  return {
    "@type": "Article",
    "@id": `${pageUrl}#article`,
    mainEntityOfPage: pageUrl,
    url: pageUrl,
    headline,
    description,
    inLanguage: "en",
    datePublished,
    dateModified,
    image: `${SITE_URL}${image}`,
    author: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function enFaqJsonLd(
  path: string,
  items: { question: string; answer: string }[],
): JsonLdNode {
  const pageUrl = `${SITE_URL}${path}`;
  return {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    url: pageUrl,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

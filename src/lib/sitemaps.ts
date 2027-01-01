import { schoolEvidence } from "@/lib/school-evidence";
import type { MetadataRoute } from "next";
import fs from "fs";
import path from "path";
import blogMeta from "@/content/blog-meta.json";
import districts from "@/content/districts.json";
import { guides, arrivalRoot } from "@/lib/arrival-guides";
import { listPaths } from "@/lib/school-lists";
import { INTERNATIONAL_SCHOOLS } from "@/lib/international-schools";
import { JUPAS_UNIVERSITY_IDS } from "@/lib/jupas-scores";
import { SITE_URL } from "@/lib/seo";
import { LOCALES, localeHref, languageAlternates } from "@/lib/i18n";
import { BLOG_CLUSTERS } from "@/lib/blog-clusters";
import { DIRECTORY_SCHOOLS, SCHOOL_STAGES } from "@/lib/school-directory-pilot";
import { METHODOLOGY_UPDATED_AT } from "@/lib/editorial-policy";
import { directoryAlternates, directoryIndexable } from "@/lib/directory-search-policy";
import { loadReport, reportRevisionDate } from "@/lib/reports";
import { checkedOn, estatePath, estates } from "@/lib/estate-school-nets";

export const SITEMAP_SECTIONS = ["core", "reports", "blog", "schools", "estates"] as const;
export type SitemapSection = (typeof SITEMAP_SECTIONS)[number];

const EVIDENCE_RELEASE = "2026-12-31";
const REPORTS_DIR = path.join(process.cwd(), "src/content/reports");
const DISTRICTS = districts as { slug: string }[];
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATES_IN_TEXT_RE = /\b(202\d-\d{2}-\d{2})\b/g;

function maxIsoDate(dates: (string | undefined | null)[]): string | undefined {
  let latest: string | undefined;
  for (const d of dates) {
    if (d && ISO_DATE_RE.test(d) && (!latest || d > latest)) {
      latest = d;
    }
  }
  return latest;
}

function extractMaxIsoDateFromText(...parts: (string | undefined | null)[]): string | undefined {
  const found: string[] = [];
  for (const part of parts) {
    if (!part) continue;
    for (const match of part.matchAll(ISO_DATES_IN_TEXT_RE)) {
      found.push(match[1]);
    }
  }
  return maxIsoDate(found);
}

function withLocales(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  const profiles = new Set(DIRECTORY_SCHOOLS.map((school) => `/schools/${school.stage}/${school.slug}`));
  for (const e of entries) {
    const pathname = e.url.replace(SITE_URL, "") || "/";
    // sitemap 里的 hreflang 必须是绝对 URL，相对路径会被 Google 忽略
    const key = profiles.has(pathname) ? pathname.slice("/schools/".length) : undefined;
    const rel = key ? directoryAlternates(key) : languageAlternates(pathname);
    const languages: Record<string, string> = {};
    for (const [lang, href] of Object.entries(rel)) languages[lang] = `${SITE_URL}${href}`;
    if (pathname === "/") {
      languages.en = `${SITE_URL}/en`;
    }
    for (const locale of LOCALES) {
      if (key && !directoryIndexable(key, locale)) continue;
      out.push({
        ...e,
        url: `${SITE_URL}${localeHref(pathname, locale)}`,
        alternates: { languages },
      });
    }
  }
  return out;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function formatLastMod(val: string | Date | undefined): string | undefined {
  if (!val) return undefined;
  const s = val instanceof Date ? val.toISOString().slice(0, 10) : String(val);
  return ISO_DATE_RE.test(s) ? s : undefined;
}

function buildCoreEntries(): MetadataRoute.Sitemap {
  const datasetDates: Record<string, string> = {
    "/lists": "2026-12-18",
    "/lists/secondary-emi-dse-2026": "2027-01-01",
    "/lists/kg-closures-vacancies": "2027-01-01",
    "/lists/primary-fee-changes": "2027-01-01",
    "/lists/p1-allocation-2025": EVIDENCE_RELEASE,
    "/lists/primary-pairs": "2026-11-24",
  };

  const base: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: EVIDENCE_RELEASE,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/tools`,
      lastModified: "2026-12-18",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: `${SITE_URL}/tools/primary-transfer`, lastModified: "2026-12-24", changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE_URL}/tools/admissions-calendar-2027`, lastModified: "2026-12-27", changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/tools/kg-subsidy-calculator`, lastModified: "2026-12-09", changeFrequency: "yearly", priority: 0.7 },
    { url: `${SITE_URL}/tools/p1-self-check`, lastModified: "2026-11-15", changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/tools/p1-school-net`, lastModified: "2026-11-15", changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/tools/school-net-map`, lastModified: "2026-12-27", changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/s1-discretionary-matcher`, lastModified: "2026-12-18", changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/primary-to-secondary-pathways`, lastModified: "2026-12-18", changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/hk-education-cost-calculator`, lastModified: "2026-12-18", changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/international-school-fees`, lastModified: "2026-12-19", changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/tools/dse-jupas-calculator`, lastModified: "2026-12-20", changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/jupas-scores`, lastModified: "2026-12-20", changeFrequency: "monthly", priority: 0.9 },
    ...JUPAS_UNIVERSITY_IDS.map((id) => ({
      url: `${SITE_URL}/jupas-scores/${id}`,
      lastModified: "2026-12-20",
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
    { url: `${SITE_URL}/international-schools`, lastModified: "2026-12-19", changeFrequency: "monthly", priority: 0.85 },
    ...INTERNATIONAL_SCHOOLS.map((s) => ({
      url: `${SITE_URL}/international-schools/${s.id}`,
      lastModified: "2026-12-19",
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/tools/p1-simulator`, lastModified: "2026-11-15", changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/tools/p1-discretionary`, lastModified: "2026-11-15", changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/compare`, lastModified: "2026-12-18", changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/questions`, lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/districts`, lastModified: "2026-12-18", changeFrequency: "monthly", priority: 0.6 },
    ...DISTRICTS.map((d) => ({
      url: `${SITE_URL}/districts/${d.slug}`,
      lastModified: EVIDENCE_RELEASE,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/planning`, lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: "2026-12-18", changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/about/data-methodology`, lastModified: METHODOLOGY_UPDATED_AT, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, lastModified: "2026-12-19", changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/partners`, lastModified: "2026-12-19", changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified: "2026-12-19", changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/terms`, lastModified: "2026-12-19", changeFrequency: "yearly", priority: 0.4 },
    ...listPaths.map((itemPath) => ({
      url: SITE_URL + itemPath,
      lastModified:
        datasetDates[itemPath] ??
        (/^\/lists\/(kowloon-city|wan-chai|central-western|sham-shui-po)-secondary-(maths|dse-english)$/.test(itemPath) ? "2027-01-01" : undefined) ??
        (itemPath.startsWith("/compare/") ? "2026-11-24" : itemPath.endsWith("-secondary-dse-english") ? "2026-12-18" : undefined),
      changeFrequency: "monthly" as const,
      priority: datasetDates[itemPath] ? 0.85 : 0.7,
    })),
  ];

  const enStaticPaths: { path: string; priority: number; lastModified?: string }[] = [
    { path: "/en", priority: 0.85, lastModified: EVIDENCE_RELEASE },
    { path: "/en/datasets/secondary-emi-dse-2026", priority: 0.8, lastModified: EVIDENCE_RELEASE },
    { path: "/en/datasets/kg-closures-vacancies", priority: 0.8, lastModified: EVIDENCE_RELEASE },
    { path: "/en/datasets/primary-fee-changes", priority: 0.8, lastModified: EVIDENCE_RELEASE },
    { path: "/en/datasets/p1-allocation-2025", priority: 0.8, lastModified: EVIDENCE_RELEASE },
    { path: "/en/datasets/international-school-fees-2026", priority: 0.85, lastModified: EVIDENCE_RELEASE },
    { path: "/en/tools/dse-jupas-calculator", priority: 0.85, lastModified: "2026-12-20" },
    { path: "/en/jupas-scores", priority: 0.9, lastModified: "2026-12-20" },
    ...JUPAS_UNIVERSITY_IDS.map((id) => ({
      path: `/en/jupas-scores/${id}`,
      priority: 0.85,
      lastModified: "2026-12-20",
    })),
    { path: "/en/international-schools", priority: 0.85 },
    ...INTERNATIONAL_SCHOOLS.map((s) => ({
      path: `/en/international-schools/${s.id}`,
      priority: 0.8,
    })),
    { path: "/en/guides/primary-one-admission", priority: 0.75 },
    { path: "/en/guides/secondary-school-places-allocation", priority: 0.75, lastModified: EVIDENCE_RELEASE },
    { path: "/en/guides/dss-and-private-school-fees", priority: 0.75, lastModified: EVIDENCE_RELEASE },
    { path: "/en/guides/international-schools-hong-kong", priority: 0.8 },
    ...DISTRICTS.map((d) => ({ path: `/en/districts/${d.slug}`, priority: 0.7, lastModified: EVIDENCE_RELEASE })),
  ];

  return [
    ...withLocales(base),
    ...[arrivalRoot, ...guides.map((g) => `${arrivalRoot}/${g.slug}`)].map((itemPath) => ({
      url: SITE_URL + itemPath,
      lastModified: "2026-12-15",
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...enStaticPaths.map((item) => ({
      url: `${SITE_URL}${item.path}`,
      lastModified: item.lastModified ?? "2026-12-18",
      changeFrequency: "monthly" as const,
      priority: item.priority,
      ...(item.path === "/en"
        ? {
            alternates: {
              languages: {
                "zh-Hant-HK": `${SITE_URL}/`,
                "zh-Hans": `${SITE_URL}/cn`,
                en: `${SITE_URL}/en`,
                "x-default": `${SITE_URL}/`,
              },
            },
          }
        : {}),
    })),
  ];
}

function buildReportsEntries(): MetadataRoute.Sitemap {
  const reportEntries = fs
    .readdirSync(REPORTS_DIR)
    .filter((f) => f.endsWith(".json"))
    .filter((f) => f !== "skhyl.json")
    .map((f) => {
      const slug = f.replace(/\.json$/, "");
      const report = loadReport(slug);
      return {
        url: `${SITE_URL}/reports/${slug}`,
        lastModified: report ? reportRevisionDate(report) : undefined,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      };
    });

  const latestReportDate = maxIsoDate(reportEntries.map((r) => formatLastMod(r.lastModified)));

  return withLocales([
    {
      url: `${SITE_URL}/reports`,
      lastModified: latestReportDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...reportEntries,
  ]);
}

function buildBlogEntries(): MetadataRoute.Sitemap {
  const posts = (blogMeta as { slug: string; updatedAt?: string; verifiedAt?: string }[]).map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    // Only use actual editorial modification or fact-verification dates; never inject build dates.
    lastModified: maxIsoDate([p.updatedAt, p.verifiedAt]),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const latestBlogDate = maxIsoDate(posts.map((p) => formatLastMod(p.lastModified)));

  const blogClusters = BLOG_CLUSTERS.map((cluster) => ({
    url: `${SITE_URL}/blog/topics/${cluster.slug}`,
    lastModified: latestBlogDate,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return withLocales([
    {
      url: `${SITE_URL}/blog`,
      lastModified: latestBlogDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...posts,
    ...blogClusters,
  ]);
}

function buildSchoolsEntries(): MetadataRoute.Sitemap {
  const stageUpdatedAt: Record<string, string> = {
    kindergarten: "2026-12-17",
    primary: "2026-12-16",
    secondary: "2026-12-18",
  };

  return withLocales([
    {
      url: `${SITE_URL}/schools`,
      lastModified: "2026-12-18",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...Object.keys(SCHOOL_STAGES).flatMap((stage) => [
      {
        url: `${SITE_URL}/schools/${stage}`,
        lastModified: stageUpdatedAt[stage],
        changeFrequency: "monthly" as const,
        priority: 0.8,
      },
      {
        url: `${SITE_URL}/schools/${stage}/directory`,
        lastModified: stageUpdatedAt[stage],
        changeFrequency: "monthly" as const,
        priority: 0.7,
      },
    ]),
    ...DIRECTORY_SCHOOLS.map((school) => {
      const checkedDate =
        extractMaxIsoDateFromText(
          school.dataYear,
          school.sourceNote,
          ...(school.sources ?? []).map((src) => src.scope),
          ...(school.detailSections ?? []).map((sec) => sec.note),
        ) ?? (school.stage === "secondary" ? "2026-10-10" : undefined);
      return {
        url: `${SITE_URL}/schools/${school.stage}/${school.slug}`,
        lastModified: schoolEvidence(school) ? maxIsoDate([checkedDate, EVIDENCE_RELEASE]) : checkedDate,
        changeFrequency: "monthly" as const,
        priority: 0.65,
      };
    }),
  ]);
}

function buildEstatesEntries(): MetadataRoute.Sitemap {
  const latestEstateDate = estates.reduce((latest, estate) => {
    const date = estate.checkedOn ?? checkedOn;
    return date > latest ? date : latest;
  }, checkedOn);

  return withLocales([
    {
      url: `${SITE_URL}${estatePath}`,
      lastModified: latestEstateDate,
      changeFrequency: "monthly",
    },
    ...estates.map(({ slug, checkedOn: verified = checkedOn }) => ({
      url: `${SITE_URL}${estatePath}/${slug}`,
      lastModified: verified,
      changeFrequency: "monthly" as const,
    })),
  ]);
}

export function getSitemapEntries(section: SitemapSection): MetadataRoute.Sitemap {
  switch (section) {
    case "core":
      return buildCoreEntries();
    case "reports":
      return buildReportsEntries();
    case "blog":
      return buildBlogEntries();
    case "schools":
      return buildSchoolsEntries();
    case "estates":
      return buildEstatesEntries();
  }
}

export function renderSitemapSectionXml(section: SitemapSection): string {
  const entries = getSitemapEntries(section);
  const body = entries
    .map((entry) => {
      const lines = [`  <url>`, `    <loc>${escapeXml(entry.url)}</loc>`];
      const langs = entry.alternates?.languages;
      if (langs) {
        for (const [hreflang, href] of Object.entries(langs)) {
          if (typeof href === "string" && href) {
            lines.push(`    <xhtml:link rel="alternate" hreflang="${escapeXml(hreflang)}" href="${escapeXml(href)}" />`);
          }
        }
      }
      const lastmod = formatLastMod(entry.lastModified);
      if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
      if (entry.changeFrequency) lines.push(`    <changefreq>${entry.changeFrequency}</changefreq>`);
      if (typeof entry.priority === "number") lines.push(`    <priority>${entry.priority}</priority>`);
      lines.push(`  </url>`);
      return lines.join("\n");
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${body}
</urlset>
`;
}

export function renderSitemapIndexXml(): string {
  const items = SITEMAP_SECTIONS.map((section) => {
    const entries = getSitemapEntries(section);
    const latest = maxIsoDate(entries.map((e) => formatLastMod(e.lastModified)));
    return [
      `  <sitemap>`,
      `    <loc>${SITE_URL}/sitemaps/${section}.xml</loc>`,
      ...(latest ? [`    <lastmod>${latest}</lastmod>`] : []),
      `  </sitemap>`,
    ].join("\n");
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</sitemapindex>
`;
}

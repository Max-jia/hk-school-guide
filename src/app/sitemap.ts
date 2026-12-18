import { guides, arrivalRoot } from "@/lib/arrival-guides";
import { listPaths } from "@/lib/school-lists";
import type { MetadataRoute } from "next";
import fs from "fs";
import path from "path";
import blogMeta from "@/content/blog-meta.json";
import districts from "@/content/districts.json";
import { SITE_URL } from "@/lib/seo";
import { LOCALES, localeHref, languageAlternates } from "@/lib/i18n";
import { BLOG_CLUSTERS } from "@/lib/blog-clusters";
import { DIRECTORY_SCHOOLS, SCHOOL_STAGES } from "@/lib/school-directory-pilot";
import { METHODOLOGY_UPDATED_AT } from "@/lib/editorial-policy";
import { directoryAlternates, directoryIndexable } from "@/lib/directory-search-policy";
import { loadReport, reportRevisionDate } from "@/lib/reports";
import { checkedOn, estatePath, estates } from "@/lib/estate-school-nets";

const REPORTS_DIR = path.join(process.cwd(), "src/content/reports");
const DISTRICTS = districts as { slug: string }[];

function reportSitemap(): MetadataRoute.Sitemap {
  return fs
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
}

function withLocales(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  const profiles = new Set(DIRECTORY_SCHOOLS.map(school => `/schools/${school.stage}/${school.slug}`));
  for (const e of entries) {
    const path = e.url.replace(SITE_URL, "") || "/";
    // sitemap 里的 hreflang 必须是绝对 URL,相对路径会被 Google 忽略
    const key = profiles.has(path) ? path.slice("/schools/".length) : undefined;
    const rel = key ? directoryAlternates(key) : languageAlternates(path);
    const languages: Record<string, string> = {};
    for (const [lang, href] of Object.entries(rel)) languages[lang] = `${SITE_URL}${href}`;
    for (const locale of LOCALES) {
      if (key && !directoryIndexable(key, locale)) continue;
      out.push({
        ...e,
        url: `${SITE_URL}${localeHref(path, locale)}`,
        alternates: { languages },
      });
    }
  }
  return out;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = (blogMeta as { slug: string; updatedAt?: string }[]).map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      // Only actual editorial modification records; never replace with build time.
      lastModified: p.updatedAt && /^\d{4}-\d{2}-\d{2}$/.test(p.updatedAt) ? p.updatedAt : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));
  const blogClusters = BLOG_CLUSTERS.map((cluster) => ({
    url: `${SITE_URL}/blog/topics/${cluster.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const datasetDates: Record<string, string> = {
    "/lists": "2026-12-18",
    "/lists/secondary-emi-dse-2026": "2026-12-17",
    "/lists/kg-closures-vacancies": "2026-12-17",
    "/lists/primary-fee-changes": "2026-12-16",
    "/lists/p1-allocation-2025": "2026-12-16",
  };

  const base: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: "2026-12-18",
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/reports`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/tools`,
      lastModified: "2026-12-18",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: `${SITE_URL}/tools/admissions-calendar-2027`, lastModified: "2026-12-09", changeFrequency: "weekly", priority: 0.7 },
    {
      url: `${SITE_URL}/tools/kg-subsidy-calculator`,
      lastModified: "2026-12-09",
      changeFrequency: "yearly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/tools/p1-self-check`,
      lastModified: "2026-11-15",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/tools/p1-school-net`,
      lastModified: "2026-11-15",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/tools/school-net-map`,
      lastModified: "2026-12-17",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/tools/s1-discretionary-matcher`,
      lastModified: "2026-12-17",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/tools/primary-to-secondary-pathways`,
      lastModified: "2026-12-17",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/tools/hk-education-cost-calculator`,
      lastModified: "2026-12-17",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}${estatePath}`,
      lastModified: estates.reduce((latest, estate) => {
        const date = estate.checkedOn ?? checkedOn;
        return date > latest ? date : latest;
      }, checkedOn),
      changeFrequency: "monthly",
    },
    ...estates.map(({ slug, checkedOn: verified = checkedOn }) => ({
      url: `${SITE_URL}${estatePath}/${slug}`,
      lastModified: verified,
      changeFrequency: "monthly" as const,
    })),
    {
      url: `${SITE_URL}/tools/p1-simulator`,
      lastModified: "2026-11-15",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/tools/p1-discretionary`,
      lastModified: "2026-11-15",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/compare`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/questions`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/districts`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/schools`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...DISTRICTS.map((d) => ({
      url: `${SITE_URL}/districts/${d.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...Object.keys(SCHOOL_STAGES).flatMap((stage) => ([
      {
        url: `${SITE_URL}/schools/${stage}`,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      },
      {
        url: `${SITE_URL}/schools/${stage}/directory`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      },
    ])),
    ...DIRECTORY_SCHOOLS.map((school) => ({
      url: `${SITE_URL}/schools/${school.stage}/${school.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
    {
      url: `${SITE_URL}/planning`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: "2026-12-18",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/about/data-methodology`,
      lastModified: METHODOLOGY_UPDATED_AT,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: "2026-12-18",
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: "2026-12-18",
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: "2026-12-18",
      changeFrequency: "yearly",
      priority: 0.4,
    },
    ...listPaths.map((itemPath) => ({
      url: SITE_URL + itemPath,
      lastModified: datasetDates[itemPath] ?? (itemPath.startsWith("/compare/") ? "2026-11-24" : undefined),
      changeFrequency: "monthly" as const,
      priority: datasetDates[itemPath] ? 0.85 : 0.7,
    })),
    ...posts,
    ...blogClusters,
    ...reportSitemap(),
  ];
  const enStaticPaths = [
    { path: "/en", priority: 0.85 },
    { path: "/en/datasets/secondary-emi-dse-2026", priority: 0.8 },
    { path: "/en/datasets/kg-closures-vacancies", priority: 0.8 },
    { path: "/en/datasets/primary-fee-changes", priority: 0.8 },
    { path: "/en/datasets/p1-allocation-2025", priority: 0.8 },
    { path: "/en/guides/primary-one-admission", priority: 0.75 },
    { path: "/en/guides/secondary-school-places-allocation", priority: 0.75 },
    { path: "/en/guides/dss-and-private-school-fees", priority: 0.75 },
    ...DISTRICTS.map((d) => ({ path: `/en/districts/${d.slug}`, priority: 0.7 })),
  ];

  return [
    ...withLocales(base),
    ...[arrivalRoot, ...guides.map((g) => arrivalRoot + "/" + g.slug)].map((itemPath) => ({
      url: SITE_URL + itemPath,
      lastModified: "2026-12-15",
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...enStaticPaths.map((item) => ({
      url: `${SITE_URL}${item.path}`,
      lastModified: "2026-12-18",
      changeFrequency: "monthly" as const,
      priority: item.priority,
    })),
  ];
}

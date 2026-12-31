import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import blogMeta from "@/content/blog-meta.json";
import { SITE_URL, toISODate, trimTitle, makeDescription } from "./seo";
import { L, LOCALE_META, localeHref, languageAlternates, type Locale } from "./i18n";
import { buildOgImageUrl } from "./og-image";
import { blogStage, blogTopic, BLOG_STAGE_LABELS, BLOG_TOPIC_LABELS } from "./blog-taxonomy";
import { ORGANIZATION_ID, WEBSITE_ID, breadcrumbJsonLd, jsonLdGraph, webPageJsonLd } from "./structured-data";

// 热文(blog)的数据访问与元数据。繁简两棵路由共用,避免两套逻辑漂移。

export const CONTENT_DIR = path.join(process.cwd(), "src/content/blog");

export type BlogMetaEntry = {
  cat: string;
  slug: string;
  date: string;
  tag: string;
  cover: string;
  title: string;
  tease: string;
  /** 简体版专用标题:内地家长搜的是「香港小学…」，与繁体标题不是同一批词 */
  scTitle?: string;
  /** 人工编辑的搜索标题；避免自动截断文章标题。 */
  seoTitle?: string;
  scSeoTitle?: string;
  /** 简体版专用摘要 */
  scTease?: string;
  /** ISO dates are editorial records; never infer a modification date from publication. */
  updatedAt?: string;
  verifiedAt?: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  body: string;
  premium: boolean;
  schoolReport?: { slug: string; label: string };
  faq?: { question: string; answer: string }[];
};

export const BLOG_META = blogMeta as BlogMetaEntry[];

export function listBlogSlugs(): string[] {
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(/\.json$/, ""));
}

export function getBlogPost(slug: string): BlogPost | null {
  const file = path.join(CONTENT_DIR, slug + ".json");
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8")) as BlogPost;
}

export function getBlogMeta(slug: string): BlogMetaEntry | undefined {
  return BLOG_META.find((m) => m.slug === slug);
}

export function blogPublishedAt(meta: BlogMetaEntry | undefined): string {
  return meta ? toISODate(meta.date) : "";
}

/** Older bodies contain their own title/date row; the page shell renders these consistently. */
export function blogBodyContent(body: string, locale: Locale): string {
  const content = body
    .replace(/^\s*<h1\b[^>]*>[\s\S]*?<\/h1>\s*/i, "")
    .replace(/^\s*<p\b[^>]*class=["'][^"']*\bblog-meta\b[^"']*["'][^>]*>[\s\S]*?<\/p>\s*/i, "")
    .trim();
  return locale === "sc"
    ? content.replace(/href="\/(blog|lists|reports|tools|schools|districts|planning|shortlist|about\/data-methodology)(?=[\/"?#])/g, 'href="/cn/$1')
    : content;
}

/** 该文章在指定语言下的完整搜索标题。 */
export function blogTitle(post: BlogPost, locale: Locale): string {
  const meta = getBlogMeta(post.slug);
  // Editorial overrides may contain mixed scripts too. Normalize them just as
  // the visible article heading; otherwise a traditional URL can advertise SC.
  if (locale === "sc" && meta?.scSeoTitle) return trimTitle(L(meta.scSeoTitle, locale));
  if (locale === "tc" && meta?.seoTitle) return trimTitle(L(meta.seoTitle, locale));
  if (locale === "sc" && meta?.scTitle) return trimTitle(L(meta.scTitle, locale));
  return trimTitle(L(post.title, locale));
}

/** 该文章在指定语言下的描述 */
export function blogDescription(post: BlogPost, locale: Locale): string {
  const meta = getBlogMeta(post.slug);
  if (locale === "sc" && meta?.scTease) return L(meta.scTease, locale).replace(/\s+/g, " ").trim().slice(0, 155);
  const tease = meta?.tease;
  const fromTease = tease ? L(tease, locale).replace(/\s+/g, " ").trim().slice(0, 155) : "";
  return fromTease || L(makeDescription(post.body), locale);
}

export function blogOgImageUrl(
  slug: string,
  title: string,
  description: string,
  meta: BlogMetaEntry | undefined,
  locale: Locale,
): string {
  const staticPngPath = path.join(process.cwd(), "public/covers/og", `${slug}.png`);
  if (fs.existsSync(staticPngPath)) {
    return `/covers/og/${slug}.png`;
  }
  const stageLabel = L(BLOG_STAGE_LABELS[blogStage(slug)], locale);
  const topicLabel = L(BLOG_TOPIC_LABELS[blogTopic(slug)], locale);
  const dateLabel = meta?.updatedAt || meta?.verifiedAt;
  return buildOgImageUrl({
    title,
    badge: `${stageLabel} · ${topicLabel}`,
    sub: description,
    meta: dateLabel
      ? L(`資料核對 ${dateLabel} · 零商業買榜`, locale)
      : L("香港升學攻略與政策解讀", locale),
    locale,
  });
}

export function blogPostMetadata(slug: string, locale: Locale): Metadata {
  const post = getBlogPost(slug);
  if (!post) return {};
  const meta = getBlogMeta(slug);
  const title = blogTitle(post, locale);
  const description = blogDescription(post, locale);
  const url = localeHref(`/blog/${slug}`, locale);
  const ogImage = blogOgImageUrl(slug, title, description, meta, locale);
  const modifiedTime = meta?.updatedAt || meta?.verifiedAt;

  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(`/blog/${slug}`) },
    openGraph: {
      type: "article",
      siteName: L("港学荟", locale),
      title,
      description,
      url,
      publishedTime: blogPublishedAt(meta) || undefined,
      modifiedTime,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}

export function blogPostJsonLd(post: BlogPost, locale: Locale) {
  const meta = getBlogMeta(post.slug);
  const iso = blogPublishedAt(meta);
  const pageUrl = `${SITE_URL}${localeHref(`/blog/${post.slug}`, locale)}`;
  const path = `/blog/${post.slug}`;
  const articleId = `${pageUrl}#article`;
  const title = blogTitle(post, locale);
  const description = blogDescription(post, locale);
  const ogImage = blogOgImageUrl(post.slug, title, description, meta, locale);
  const dateModified = meta?.updatedAt || meta?.verifiedAt;
  return jsonLdGraph(locale, [{
    "@type": "Article",
    "@id": articleId,
    headline: title,
    description,
    datePublished: iso || undefined,
    dateModified,
    author: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
    mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
    image: `${SITE_URL}${ogImage}`,
    inLanguage: LOCALE_META[locale].htmlLang,
    isPartOf: { "@id": WEBSITE_ID },
  }, webPageJsonLd({ path, title, description, locale, mainEntity: { "@id": articleId } }),
  breadcrumbJsonLd(path, [
    { name: "首頁", path: "/" },
    { name: "熱文", path: "/blog" },
    { name: title, path },
  ], locale)]);
}

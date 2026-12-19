import ParentFaq from "@/components/ParentFaq";
import { blogQuestions, questionsInBody } from "@/lib/reading-questions";
import { schoolComparisonStages } from "@/lib/school-comparison-series";
import type { Metadata } from "next";
import BlogSeriesNavigation from "@/components/BlogSeriesNavigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Localize from "@/components/Localize";
import { L, localeHref, type Locale } from "@/lib/i18n";
import {
  listBlogSlugs,
  getBlogPost,
  getBlogMeta,
  BLOG_META,
  blogBodyContent,
  blogDescription,
  blogPublishedAt,
  blogPostMetadata,
  blogPostJsonLd,
} from "@/lib/blog";
import { blogStage, blogTopic, BLOG_STAGE_LABELS, BLOG_TOPIC_LABELS } from "@/lib/blog-taxonomy";
import { blogClustersForArticle, clusterArticles, clusterCoreArticle } from "@/lib/blog-clusters";
import { serializeJsonLd } from "@/lib/structured-data";
import { blogRelatedLinks } from "@/lib/blog-related-links";
import { buildBlogNextStepActions } from "@/lib/blog-next-steps";
import KindergartenFeeLookup from "@/components/blog/KindergartenFeeLookup";
import BlogNextStepBar from "@/components/blog/BlogNextStepBar";
import BlogRelatedLinks from "@/components/blog/BlogRelatedLinks";
import BlogRelatedLinksAnalytics from "@/components/blog/BlogRelatedLinksAnalytics";
import AdSlot from "@/components/ads/AdSlot";
import AdmissionsAlertBox from "@/components/monetization/AdmissionsAlertBox";
import PartnerScenarioCard from "@/components/monetization/PartnerScenarioCard";
import { splitBlogHtmlForMidAd } from "@/lib/blog-ad-split";
import relatedStyles from "@/components/blog/BlogRelatedLinks.module.css";

function readableDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${year}年${Number(month)}月${Number(day)}日`;
}

export function generateStaticParams() {
  return listBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return blogPostMetadata(slug, "tc");
}

export default async function BlogPostPage({
  params,
  locale = "tc",
}: {
  params: Promise<{ slug: string }>;
  locale?: Locale;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) {
    return (
      <main className="w-full">
        <SiteHeader locale={locale} />
        <p className="p-8">{L("文章不存在", locale)}</p>
        <SiteFooter locale={locale} />
      </main>
    );
  }
  const faq = blogQuestions(post, Object.hasOwn(schoolComparisonStages, slug));
  const existing = questionsInBody(post.body,faq).map(q => L(q.question,locale));
  const jsonLd = blogPostJsonLd(post, locale);
  const meta = getBlogMeta(slug);
  const publishedAt = blogPublishedAt(meta);
  const stage = blogStage(slug);
  const topic = blogTopic(slug);
  const baseSidebar = blogRelatedLinks(slug);
  const interviewSeries = blogClustersForArticle(slug).some((item) => item.slug === "kindergarten-interviews");
  const sidebarGroups = baseSidebar && interviewSeries ? {
    ...baseSidebar,
    groups: [
      { id: "interview-series", title: "幼稚园面试专题", links: [{ label: "浏览50所幼稚园面试文章", href: "/blog/topics/kindergarten-interviews", description: "按学校查找面见资料" }] },
      ...baseSidebar.groups,
    ],
  } : baseSidebar;
  const hasBodyRelatedLinks = /(?:相关阅读|延伸阅读|相关文章)<\/strong>/.test(post.body);
  const clusters = blogClustersForArticle(slug);
  const series = clusters.find((item) => item.kind === "series");
  const cluster = clusters[0];
  const clusterCore = cluster ? clusterCoreArticle(cluster) : undefined;
  const clusterRelated = cluster ? clusterArticles(cluster)
    .filter((item) => item.slug !== slug && item.slug !== cluster.coreSlug)
    .slice(0, 2) : [];
  const related = cluster ? [clusterCore, ...clusterRelated]
    .filter((item): item is NonNullable<typeof item> => Boolean(item && item.slug !== slug))
    .slice(0, 3) : BLOG_META.filter((item) => item.slug !== slug)
    .sort((a, b) => {
      const aMatch = Number(blogStage(a.slug) === stage) * 2 + Number(blogTopic(a.slug) === topic);
      const bMatch = Number(blogStage(b.slug) === stage) * 2 + Number(blogTopic(b.slug) === topic);
      return bMatch - aMatch || (b.updatedAt ?? blogPublishedAt(b)).localeCompare(a.updatedAt ?? blogPublishedAt(a));
    })
    .slice(0, 3);

  const articleLead = blogDescription(post, locale);
  const nextStepActions = buildBlogNextStepActions({
    slug,
    stage,
    topic,
    schoolReport: post.schoolReport,
    sidebarGroups,
  });

  return (
    <Localize locale={locale}>
      <main className="w-full min-w-0 max-w-full">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
        <SiteHeader locale={locale} />
        <div className={sidebarGroups ? relatedStyles.container : "mx-auto max-w-[880px] px-4 pb-24"}>
          <p className="pt-8 font-mono text-sm uppercase text-[var(--p-secondary)]">
            <a
              href={localeHref("/blog", locale)}
              className="text-[var(--p-secondary)] no-underline hover:underline"
            >
              热文
            </a>{" "}
            · 阅读
          </p>
          <div className={sidebarGroups ? relatedStyles.layout : undefined}>
            <div className={sidebarGroups ? relatedStyles.articleColumn : undefined}>
              {clusters.length > 0 && !series && (
                <p className="mb-0 rounded-lg bg-[var(--p-bg-yellow)] px-4 py-3 text-sm leading-relaxed text-[var(--p-fg)]">
                  <strong>{L("相关专题：", locale)}</strong>
                  {clusters.map((item, index) => (
                    <span key={item.slug}>
                      {index > 0 && " · "}
                      <a href={localeHref(`/blog/topics/${item.slug}`, locale)} className="font-bold text-[var(--p-fg)] underline underline-offset-4">{L(item.title, locale)}</a>
                    </span>
                  ))}
                </p>
              )}
              <article className="blog-article">
                <header className="border-b border-[var(--p-gray-300)] pb-6">
                  <p className="mb-3 font-mono text-sm text-[var(--p-secondary)]">
                    {L(BLOG_STAGE_LABELS[stage], locale)} · {L(BLOG_TOPIC_LABELS[topic], locale)}
                  </p>
                  <h1>{L(post.title, locale)}</h1>
                  {slug === "hong-kong-primary-school-fees-2026-27" && (
                    <a className="mb-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={localeHref("/lists/primary-fee-changes", locale)}>
                      {L("查93所小學歷年學費，看看今年多付多少", locale)} →
                    </a>
                  )}
                  {post.schoolReport && <a className="mb-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={localeHref(`/reports/${post.schoolReport.slug}`, locale)}>{L(post.schoolReport.label, locale)} →</a>}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--p-secondary)]">
                    <span>{L("编辑：港学荟", locale)}</span>
                    {publishedAt && <span>{L("发布", locale)} <time dateTime={publishedAt}>{readableDate(publishedAt)}</time></span>}
                    {meta?.updatedAt && <span>{L("更新", locale)} <time dateTime={meta.updatedAt}>{readableDate(meta.updatedAt)}</time></span>}
                    {meta?.verifiedAt && <span>{L("资料核对", locale)} <time dateTime={meta.verifiedAt}>{readableDate(meta.verifiedAt)}</time></span>}
                  </div>
                  {!meta?.verifiedAt && (
                    <p className="mb-0 mt-3 text-sm text-[var(--p-secondary)]">
                      {L("本文尚未标记本轮资料核对日期。学费和招生安排请以学校及教育局当届公告为准。", locale)}
                    </p>
                  )}
                </header>
                <section
                  id="article-answer-capsule"
                  aria-label={L("核心結論速覽", locale)}
                  className="mt-6 rounded-2xl border border-black/15 bg-stone-50/90 p-4 dark:border-white/15 dark:bg-white/5 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="!m-0 !border-0 !p-0 font-serif text-base font-bold text-[var(--p-fg)]">
                      核心结论速览
                    </h2>
                    <span className="font-mono text-xs text-[var(--p-secondary)]">
                      {BLOG_STAGE_LABELS[stage]} · {BLOG_TOPIC_LABELS[topic]}
                    </span>
                  </div>
                  <p className="mb-0 mt-2 text-sm leading-6 text-[var(--p-fg)]">
                    {articleLead}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-[var(--p-secondary)]">
                    <span className="rounded-full border border-black/15 px-2.5 py-1 dark:border-white/15">
                      {meta?.verifiedAt
                        ? `官方资料核对 ${readableDate(meta.verifiedAt)}`
                        : meta?.updatedAt
                          ? `内容更新 ${readableDate(meta.updatedAt)}`
                          : "按学校及教育局当届公告核实"}
                    </span>
                    <span className="rounded-full border border-black/15 px-2.5 py-1 dark:border-white/15">
                      零商业买榜 · 不编造民间 Band 标签
                    </span>
                    {post.schoolReport && (
                      <a
                        href={localeHref(`/reports/${post.schoolReport.slug}`, locale)}
                        className="rounded-full border border-black/15 px-2.5 py-1 font-semibold text-[var(--p-fg)] underline underline-offset-4 dark:border-white/15"
                      >
                        查看对应学校深度报告 →
                      </a>
                    )}
                    {!post.schoolReport && cluster && (
                      <a
                        href={localeHref(`/blog/topics/${cluster.slug}`, locale)}
                        className="rounded-full border border-black/15 px-2.5 py-1 font-semibold text-[var(--p-fg)] underline underline-offset-4 dark:border-white/15"
                      >
                        更多「{cluster.title}」→
                      </a>
                    )}
                  </div>
                </section>
                <BlogNextStepBar slug={slug} locale={locale} actions={nextStepActions} />
                {series && <BlogSeriesNavigation series={series} slug={slug} locale={locale} position="top" />}
                {sidebarGroups && <BlogRelatedLinks slug={slug} locale={locale} config={sidebarGroups} compact />}
                {(() => {
                  const bodyHtml = blogBodyContent(L(post.body, locale), locale);
                  const split = splitBlogHtmlForMidAd(bodyHtml);
                  if (!split) {
                    return <div className="pt-6" dangerouslySetInnerHTML={{ __html: bodyHtml }} />;
                  }
                  return (
                    <>
                      <div className="pt-6" dangerouslySetInnerHTML={{ __html: split.before }} />
                      <AdSlot placement="blog_mid" locale={locale} />
                      <div dangerouslySetInnerHTML={{ __html: split.after }} />
                    </>
                  );
                })()}
                {slug.endsWith("-s1-interview-2027") && (
                  <>
                    <section
                      aria-labelledby="s1-official-timeline-heading"
                      className="my-8 rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] p-5 sm:p-6"
                    >
                      <h2 id="s1-official-timeline-heading" className="!m-0 !border-0 !p-0 font-serif text-xl font-bold text-[var(--p-fg)]">
                        {L("2027/28 中一自行分配官方關鍵節點與面試撞期核查", locale)}
                      </h2>
                      <p className="mb-0 mt-2 text-sm leading-6 text-[var(--p-secondary)]">
                        {L("以下為香港教育局全港統一中一派位法定時間表（單校面試安排及能否改期，以校方最新公告及面試通知書為準）：", locale)}
                      </p>
                      <ul className="mb-0 mt-3 space-y-1.5 pl-5 text-sm leading-6 text-[var(--p-fg)]">
                        <li><strong>{L("2027 年 1 月 4–18 日：", locale)}</strong>{L("遞交中一自行分配學位申請（全港最多只可報 2 所參加派位中學）。", locale)}</li>
                        <li><strong>{L("2027 年 3 月 31 日：", locale)}</strong>{L("校方通知列入自行分配正取名單之學生家長。", locale)}</li>
                        <li><strong>{L("2027 年 7 月 6 日：", locale)}</strong>{L("教育局公布自行分配及統一派位正式結果。", locale)}</li>
                        <li><strong>{L("2027 年 7 月 8–9 日：", locale)}</strong>{L("往獲派中學辦理入學註冊手續。", locale)}</li>
                      </ul>
                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                        <a
                          href={localeHref("/tools/s1-discretionary-matcher", locale)}
                          className="underline underline-offset-4 decoration-[var(--p-purple)]"
                        >
                          {L("用 439 校中一自行分配配對器核對面試會否撞期 →", locale)}
                        </a>
                        <a
                          href={localeHref("/tools/admissions-calendar-2027", locale)}
                          className="underline underline-offset-4 decoration-[var(--p-purple)]"
                        >
                          {L("匯出 2027/28 升中面試與截止日曆 (.ics) →", locale)}
                        </a>
                      </div>
                    </section>
                    <AdmissionsAlertBox
                      locale={locale}
                      defaultStage="secondary"
                      placement="s1_interview_blog"
                      entryPage={localeHref(`/blog/${slug}`, locale)}
                    />
                    <PartnerScenarioCard
                      partnerId="hk-interview-tutoring"
                      placement="s1_interview_partner"
                      pageType="blog"
                      locale={locale}
                      customHeadline={L("中一面試與英語表達補強合作席位", locale)}
                      customSummary={L("預留予透明收費、非保錄承諾的香港英文或升中面試評估機構，為家長提供試聽與準備資源入口。", locale)}
                    />
                  </>
                )}
                <AdSlot placement="blog_after_article" locale={locale} />
                <ParentFaq items={faq} locale={locale} path={"/blog/" + slug} alreadyVisible={existing} />
                {slug === "hong-kong-kindergarten-fees-2026-27" && <KindergartenFeeLookup locale={locale} />}
                {series && <BlogSeriesNavigation series={series} slug={slug} locale={locale} position="bottom" />}
                {!series && !hasBodyRelatedLinks && <section className="mt-14 border-t border-[var(--p-gray-300)] pt-7" aria-labelledby="blog-related-heading">
                  <h2 id="blog-related-heading" className="!mt-0 !border-0 !pt-0">{L("继续阅读", locale)}</h2>
                  <ul className="grid gap-3 !pl-0 md:grid-cols-3">
                    {related.map((item) => (
                      <li key={item.slug} className="!m-0 list-none rounded-lg border border-[var(--p-gray-300)] p-4">
                        <a href={localeHref(`/blog/${item.slug}`, locale)} className="block font-semibold no-underline hover:underline">
                          {locale === "sc" && item.scTitle ? item.scTitle : L(item.title, locale)}
                        </a>
                        <span className="mt-2 block text-xs text-[var(--p-secondary)]">
                          {L(BLOG_STAGE_LABELS[blogStage(item.slug)], locale)} · {L(BLOG_TOPIC_LABELS[blogTopic(item.slug)], locale)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>}
              </article>
            </div>
            {sidebarGroups && <BlogRelatedLinks slug={slug} locale={locale} config={sidebarGroups} />}
          </div>
          {(sidebarGroups || nextStepActions.length > 0) && <BlogRelatedLinksAnalytics slug={slug} />}
        </div>
        <SiteFooter locale={locale} />
      </main>
    </Localize>
  );
}

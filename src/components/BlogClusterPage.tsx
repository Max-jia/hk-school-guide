import KindergartenInterviewIndex from "@/components/KindergartenInterviewIndex";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { clusterArticles, clusterCoreArticle, type BlogCluster } from "@/lib/blog-clusters";
import { schoolComparisonStages } from "@/lib/school-comparison-series";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { collectionSchema } from "@/lib/collection-schema";
import { serializeJsonLd } from "@/lib/structured-data";

function titleFor(entry: { title: string; scTitle?: string }, locale: Locale): string {
  return locale === "sc" && entry.scTitle ? entry.scTitle : L(entry.title, locale);
}

export default function BlogClusterPage({ cluster, locale }: { cluster: BlogCluster; locale: Locale }) {
  const core = clusterCoreArticle(cluster);
  const seriesArticles = clusterArticles(cluster);
  const articles = seriesArticles.filter((entry) => entry.slug !== cluster.coreSlug);
  const isSeries = cluster.kind === "series";
  const comparisonGroups = cluster.slug === "popular-school-comparisons"
    ? ([ ["kg", "幼稚園"], ["primary", "小學"], ["secondary", "中學"] ] as const).map(([level, title]) => ({
      level, title, articles: seriesArticles.filter((entry) => schoolComparisonStages[entry.slug as keyof typeof schoolComparisonStages] === level),
    }))
    : [];
  const ArticleTitle = comparisonGroups.length ? "h4" : "h3";
  const seriesList = (entries: typeof seriesArticles) => (
    <ol className="grid gap-4 p-0">
      {entries.map((entry) => (
        <li key={entry.slug} className="list-none">
          <a href={localeHref(`/blog/${entry.slug}`, locale)} className="block rounded-xl border border-[var(--p-gray-300)] p-5 text-[var(--p-fg)] no-underline hover:bg-[var(--p-bg-yellow)] focus-visible:outline-2 focus-visible:outline-offset-2">
            <span className="text-sm text-[var(--p-secondary)]">{L("第", locale)} {seriesArticles.indexOf(entry) + 1} {L("篇", locale)} / {seriesArticles.length}</span>
            {cluster.sections && <span className="ml-3 text-sm text-[var(--p-secondary)]">{L(cluster.sections.find((section) => section.articleSlugs.includes(entry.slug))?.title ?? "", locale)}</span>}
            <ArticleTitle className="mb-0 mt-2 font-serif text-xl font-bold">{titleFor(entry, locale)}</ArticleTitle>
            <p className="mb-0 mt-2 text-sm leading-relaxed text-[var(--p-secondary)]">{L(locale === "sc" && entry.scTease ? entry.scTease : entry.tease, locale)}</p>
          </a>
        </li>
      ))}
    </ol>
  );
  const path = `/blog/topics/${cluster.slug}`;
  const schema = collectionSchema({ path, title: cluster.title, description: cluster.description, locale,
    breadcrumbs: [{ name: "首頁", path: "/" }, { name: "擇校文章", path: "/blog" }, { name: cluster.title, path }],
    items: [...(core ? [core] : []), ...articles].map((entry) => ({ name: titleFor(entry, locale), path: `/blog/${entry.slug}` })),
  });
  return (
    <main className="w-full">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <SiteHeader locale={locale} />
      <div className="mx-auto max-w-[960px] px-4 pb-24">
        <p className="pt-8 font-mono text-sm uppercase text-[var(--p-secondary)]">
          <a href={localeHref("/blog", locale)} className="text-[var(--p-secondary)] no-underline hover:underline">{L("择校文章", locale)}</a>
          {" · "}{L(isSeries ? "系列目录" : "专题", locale)}
        </p>
        <header className="max-w-[820px] border-b border-[var(--p-gray-300)] pb-7">
          <p className="mb-2 font-mono text-sm text-[var(--p-secondary)]">{L(isSeries ? "系列目录 · 按顺序阅读" : "择校专题", locale)} · {articles.length + (core ? 1 : 0)} {L("篇文章", locale)}</p>
          <h1 className="m-0 font-serif text-[clamp(32px,5vw,48px)] font-bold leading-tight text-[var(--p-fg)]">{L(cluster.title, locale)}</h1>
          <p className="mb-0 mt-4 text-base leading-relaxed text-[var(--p-secondary)] md:text-lg">{L(cluster.description, locale)}</p>
          <p className="mb-0 mt-4 rounded-lg bg-[var(--p-bg-yellow)] p-4 text-sm leading-relaxed text-[var(--p-fg)]">
            <strong>{L("适合你在这个阶段查看：", locale)}</strong>{L(cluster.intent, locale)}。
          </p>
        </header>

        {cluster.slug === "school-fees-2026-27" && <section className="mt-8" aria-labelledby="fee-examples">
          <h2 id="fee-examples" className="font-serif text-2xl font-bold">{L("三所学校的全年学费怎样算", locale)}</h2>
          <ul className="space-y-3 pl-5">
            <li>{L("幼稚园看校舍和班别。学之园凯帆荟半日粤英班每期7,500港元，收12期，全年90,000港元。同校半日普英班全年93,600港元。", locale)} <a className="underline" href="https://applications.edb.gov.hk/schoolsearch/schoolfee/561207.pdf">{L("教育局收费证明书", locale)}</a></li>
            <li>{L("小学看缴费期数。拔萃女小学全年94,000港元，分10期。做六年预算时，把以后每年的加费和交通开支另列。", locale)} <a className="underline" href="https://www.dgjs.edu.hk/?page_id=39">{L("拔萃女小学收费及减免", locale)}</a></li>
            <li>{L("中学要分课程。保良局颜宝铃书院初中及DSE路线全年35,900港元，IBDP两个学年各98,400港元。按这一学年的收费比较，两条路线每年相差62,500港元。", locale)} <a className="underline" href="https://www.npl.edu.hk/en/site/view?name=Scheme">{L("颜宝铃书院收费表", locale)}</a></li>
          </ul>
        </section>}
        {isSeries && (
          <section className="mt-8" aria-labelledby="series-directory-heading">
            <h2 id="series-directory-heading" className="font-serif text-2xl font-bold">{L("按目录阅读", locale)}</h2>
            {cluster.sections && <nav aria-label={L("分类目录", locale)} className="mb-5 flex flex-wrap gap-3">
              {cluster.sections.map((section) => <a key={section.clusterSlug} href={localeHref(`/blog/topics/${section.clusterSlug}`, locale)} className="rounded-lg border border-[var(--p-gray-300)] px-4 py-2 text-sm font-semibold">{L(section.title, locale)} · {section.articleSlugs.length} {L("篇", locale)}</a>)}
            </nav>}
            {comparisonGroups.length ? <>
              <nav aria-label={L("按学段跳转", locale)} className="mb-5 flex flex-wrap gap-3">
                {comparisonGroups.map(({ level, title, articles }) => <a key={level} href={`#comparison-${level}`} className="rounded-lg border border-[var(--p-gray-300)] px-4 py-2 text-sm font-semibold">{L(title, locale)} · {articles.length} {L("篇", locale)}</a>)}
              </nav>
              {comparisonGroups.map(({ level, title, articles }) => <section key={level} id={`comparison-${level}`} className="mt-8 scroll-mt-24" aria-labelledby={`comparison-${level}-heading`}>
                <h3 id={`comparison-${level}-heading`} className="font-serif text-xl font-bold">{L(title, locale)}</h3>
                {seriesList(articles)}
              </section>)}
            </> : seriesList(seriesArticles)}
          </section>
        )}

        {!isSeries && core && (
          <section className="mt-8" aria-labelledby="cluster-core-heading">
            <h2 id="cluster-core-heading" className="font-serif text-2xl font-bold text-[var(--p-fg)]">{L("先读核心指南", locale)}</h2>
            <a href={localeHref(`/blog/${core.slug}`, locale)} className="block rounded-xl border-2 border-[var(--p-fg)] p-5 text-[var(--p-fg)] no-underline hover:bg-[var(--p-bg-yellow)]">
              <h3 className="m-0 font-serif text-xl font-bold">{titleFor(core, locale)}</h3>
              <p className="mb-0 mt-2 text-sm leading-relaxed text-[var(--p-secondary)]">{L(locale === "sc" && core.scTease ? core.scTease : core.tease, locale)}</p>
              <span className="mt-3 inline-block text-sm font-bold">{L("阅读核心指南", locale)} →</span>
            </a>
          </section>
        )}

        {!isSeries && (cluster.slug === "kindergarten-interviews" ? (
          <KindergartenInterviewIndex items={articles} locale={locale} />
        ) : articles.length > 0 && (
          <section className="mt-9" aria-labelledby="cluster-supporting-heading">
            <h2 id="cluster-supporting-heading" className="font-serif text-2xl font-bold text-[var(--p-fg)]">{L("按具体问题继续", locale)}</h2>
            <ul className="grid gap-3 p-0 md:grid-cols-2">
              {articles.map((entry) => (
                <li key={entry.slug} className="list-none rounded-xl border border-[var(--p-gray-300)] p-4">
                  <a href={localeHref(`/blog/${entry.slug}`, locale)} className="font-semibold text-[var(--p-fg)] hover:underline">{titleFor(entry, locale)}</a>
                  <p className="mb-0 mt-2 text-sm leading-relaxed text-[var(--p-secondary)]">{L(locale === "sc" && entry.scTease ? entry.scTease : entry.tease, locale)}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <p className="mt-10 border-t border-[var(--p-gray-300)] pt-5 text-sm text-[var(--p-secondary)]">
          {L("相关制度、收费和招生安排会按学年更新。涉及申请资格、日期或金额时，请打开文章核对资料日期，并以教育局及学校当届公告为准。", locale)}
        </p>
      </div>
      <SiteFooter locale={locale} />
    </main>
  );
}

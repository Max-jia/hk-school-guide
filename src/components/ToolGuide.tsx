import ParentFaq from "./ParentFaq";
import AdSlot from "@/components/ads/AdSlot";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { toolGuides, type ToolSlug } from "@/lib/tool-guides";
import { ORGANIZATION_ID, breadcrumbJsonLd, jsonLdGraph, serializeJsonLd, webPageJsonLd } from "@/lib/structured-data";
import { SITE_URL } from "@/lib/seo";

export default function ToolGuide({
  slug,
  locale,
  skipAd = false,
}: {
  slug: ToolSlug;
  locale: Locale;
  skipAd?: boolean;
}) {
  const guide = toolGuides[slug];
  const path = slug === "school-match" ? "/tools" : "/tools/" + slug;
  const url = SITE_URL + localeHref(path, locale);
  const graph = jsonLdGraph(locale, [
    ...(slug === "school-match"
      ? []
      : [
          webPageJsonLd({
            path,
            title: guide.title,
            locale,
            mainEntity: { "@id": url + "#application" },
          }),
          breadcrumbJsonLd(path, [{ name: "選校工具", path: "/tools" }, { name: guide.title, path }], locale),
        ]),
    {
      "@type": "WebApplication",
      "@id": url + "#application",
      url,
      name: L(guide.title, locale),
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      provider: { "@id": ORGANIZATION_ID },
      inLanguage: locale === "tc" ? "zh-Hant-HK" : "zh-Hans",
    },
  ]);
  return <div className="mx-auto max-w-3xl pb-8">
    {!skipAd && <AdSlot placement="tool_after_result" locale={locale} />}
    <section className="space-y-3 px-4"><h2 className="font-serif text-2xl font-bold">{L(guide.title + "使用指南", locale)}</h2>
      {guide.paragraphs.map(text => <p key={text} className="leading-7">{L(text, locale)}</p>)}
      {slug === "p1-simulator" && <p><a className="underline" href={localeHref("/blog/p1-central-allocation-form-2027", locale)}>{L("看41及12校網的甲乙部填表示範", locale)}</a></p>}
    </section>
    <ParentFaq items={guide.faq.map(([question, answer]) => ({ question, answer }))} path={path} locale={locale}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(graph) }}/>
  </div>;
}

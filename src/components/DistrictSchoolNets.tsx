import { getBlogMeta } from "@/lib/blog";
import { primaryNetArticles } from "@/lib/blog-clusters";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { collectionSchema } from "@/lib/collection-schema";
import { serializeJsonLd } from "@/lib/structured-data";
import type { District } from "@/lib/districts";

const nets: Record<string, [string[], string]> = {
  "central-western": [["11"], "HK1"], "wan-chai": [["12"], "HK2"], eastern: [["14", "16"], "HK3"], southern: [["18"], "HK4"],
  "yau-tsim-mong": [["31", "32"], "KL1"], "sham-shui-po": [["40"], "KL2"], "kowloon-city": [["34", "35", "41"], "KL3"],
  "wong-tai-sin": [["43", "45"], "KL4"], "kwun-tong": [["46", "48"], "KL5"], "kwai-tsing": [["64", "65", "66"], "NT1"],
  "tsuen-wan": [["62"], "NT2"], "tuen-mun": [["70", "71"], "NT3"], "yuen-long": [["72", "73", "74"], "NT4"],
  north: [["80", "81", "83"], "NT5"], "tai-po": [["84"], "NT6"], "sha-tin": [["88", "89", "91"], "NT7"],
  "sai-kung": [["95"], "NT8"], islands: [["96", "97", "98", "99"], "NT9"]
};
export default function DistrictSchoolNets({ district, locale }: { district: District; locale: Locale }) {
  const [primary, secondary] = nets[district.slug];
  const path = "/districts/" + district.slug;
  const secondarySlug = district.slug + "-secondary-net-analysis";
  const items = primary.map(net => ({name: net + "網", path: primaryNetArticles[net] ? "/blog/" + primaryNetArticles[net] : "/tools/p1-school-net#net-" + net }));
  const secondaryUrl = getBlogMeta(secondarySlug) ? localeHref("/blog/" + secondarySlug, locale) : "https://www.edb.gov.hk/tc/edu-system/primary-secondary/spa-systems/secondary-spa/general-info/";
  const schema = collectionSchema({ path, locale, title: district.zh + "小學與幼稚園", breadcrumbs: [{name:"分區盤點",path:"/districts"},{name:district.zh,path}], items });
  return <section className="mt-5 space-y-2 border-l-2 border-stone-400 pl-4" aria-label={L("本區校網",locale)}>
    <p><strong>{L("小一校網",locale)}</strong>　{items.map(item => <a key={item.path} className="mr-3 inline-block underline" href={localeHref(item.path,locale)}>{L(item.name,locale)}</a>)}</p>
    <p><strong>{L("升中校網",locale)}</strong>　<a className="underline" href={secondaryUrl}>{L(district.zh,locale)} {secondary}</a></p>
    <p className="max-w-2xl text-sm">{L("小一統派乙部看實際住址；升中一般按就讀小學所在的校網，獲批跨網另計。街道或屋苑接近區界，請按門牌查圖。",locale)} <a className="underline" href="https://www.edb.gov.hk/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/school-lists/">{L("教育局小一校網",locale)}</a></p>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(schema)}}/>
  </section>;
}

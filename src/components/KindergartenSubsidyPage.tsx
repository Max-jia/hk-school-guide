import ToolGuide from "./ToolGuide";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Calculator from "@/components/KindergartenSubsidyCalculator";
import { L, localeHref, languageAlternates, type Locale } from "@/lib/i18n";

const path = "/tools/kg-subsidy-calculator";
const title = "2026/27 幼稚園學費減免計算機";
const desc = "選半日或全日 K1、全日 N 班，按家庭收入或已知減免幅度，試算每月學費、膳費減免和家庭實付。";
export function subsidyMetadata(locale: Locale): Metadata {
  const url = localeHref(path, locale);
  const tTitle = L(title, locale);
  const tDesc = L(desc, locale);
  return {
    title: tTitle,
    description: tDesc,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      title: tTitle,
      description: tDesc,
      url,
      images: [{ url: "/og-home.png", width: 1200, height: 630, alt: tTitle }],
    },
    twitter: { card: "summary_large_image", title: tTitle, description: tDesc, images: ["/og-home.png"] },
  };
}
export default function KindergartenSubsidyPage({ locale }: { locale: Locale }) {
  const t = (s: string) => L(s,locale);
  const official = "https://www.wfsfaa.gov.hk/"+locale+"/sfo/preprimary/kcfr/";
  return <><SiteHeader locale={locale}/><main className="mx-auto max-w-3xl space-y-5 px-5 py-10">
    <h1 className="font-serif text-3xl font-bold">{t(title)}</h1><p>{t(desc)}</p>
    <p><a className="underline" href={localeHref("/blog/hong-kong-kindergarten-fees-2026-27#school-fee-lookup",locale)}>{t("先查校舍收費")}</a></p>
    <Calculator locale={locale} />
    <h2 className="font-serif text-xl font-semibold">{t("上限怎樣影響自付額？")}</h2>
    <p>{t("半日 K1 全年最多按 11,750 元計，全日按 30,540 元計；全日膳費每月最多計 639 元。即使獲全額減免，超過上限的部分仍由家庭負擔。2至3歲全日 N 班按月計，學費連膳費上限 8,385 元。")}</p>
    <p>{t("幼稚園就學開支津貼每學年只發一次。正在領取綜援的學童，一般應透過社署申領就學津貼。")}</p>
    <p className="flex flex-wrap gap-4 underline">{[["amount","學資處減免金額"],["assessment","入息審查"],["eligibility","身份及社會需要"],["details","適用課程"]].map(([link,label])=><a key={link} href={official+link+".php"}>{t(label)}</a>)}</p>
    <ToolGuide slug="kg-subsidy-calculator" locale={locale}/>
  </main><SiteFooter locale={locale}/></>;
}

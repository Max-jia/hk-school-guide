import type { Metadata } from "next";
import districtsData from "@/content/districts.json";
import secondaryData from "@/content/secondary-emi-dse-2026.json";
import schools from "@/content/schools.json";
import kindergartens from "@/content/kindergartens.json";
import { L, LOCALE_META, localeHref, languageAlternates, type Locale } from "./i18n";

export type District = { slug: string; zh: string; en: string; blurb: string };

export type DistrictSecondarySummary = {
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

export const DISTRICTS = districtsData as District[];

const SECONDARY_DISTRICTS = secondaryData.districts as DistrictSecondarySummary[];

export function findDistrict(slug: string): District | undefined {
  return DISTRICTS.find((d) => d.slug === slug);
}

export function findDistrictSecondary(slug: string): DistrictSecondarySummary | undefined {
  return SECONDARY_DISTRICTS.find((d) => d.slug === slug);
}

export function districtMetadata(slug: string, locale: Locale): Metadata {
  const d = findDistrict(slug);
  if (!d) return {};
  const sec = findDistrictSecondary(slug);
  const psCount = (schools as { district_zh: string }[]).filter((s) => s.district_zh === d.zh).length;
  const kgCount = (kindergartens as { district_zh: string }[]).filter((s) => s.district_zh === d.zh).length;
  const title = L(`${d.zh}小学、中学与幼稚园盘点：校网、授课语言、学费与升学查核`, locale);
  const secFact = sec
    ? `本区共${sec.total}所中学（${sec.emiMath}所全英数学、${sec.degreeEnrolled}所披露学士入读比例）、`
    : "";
  const description = L(
    `${d.zh}（${d.en}）官方选校资料：${secFact}${psCount}所小学及${kgCount}所幼稚园。香港教育局不公布官方Band分级或排名，按校网、授课语言与学费查核。${d.blurb}`,
    locale,
  );
  const canonical = localeHref(`/districts/${slug}`, locale);
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: languageAlternates(`/districts/${slug}`),
    },
    openGraph: {
      type: "website",
      siteName: L("港学荟", locale),
      title,
      description,
      url: canonical,
      locale: LOCALE_META[locale].ogLocale,
      images: [{ url: "/og-home.png", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-home.png"],
    },
  };
}

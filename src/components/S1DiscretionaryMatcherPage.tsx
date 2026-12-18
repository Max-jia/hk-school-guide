import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ToolGuide from "@/components/ToolGuide";
import S1DiscretionaryMatcher from "@/components/S1DiscretionaryMatcher";
import { L, languageAlternates, localeHref, otherLocale, type Locale } from "@/lib/i18n";
import {
  S1_OFFICIAL_DATES,
  getS1MatcherDistricts,
  getS1MatcherSchools,
} from "@/lib/s1-matcher-data";

const path = "/tools/s1-discretionary-matcher";
const title = "2027/28 中一自行分配與 DSE 選校配對器";
const desc =
  "一次篩選全港439所中學，並排核對兩校自行分配資格、2027年已公布面試日期會否撞期、初中授課語言及DSE升學實證，兼覆蓋40所熱門中學面試指南。";

export function s1MatcherMetadata(locale: Locale): Metadata {
  const url = localeHref(path, locale);
  const localizedTitle = L(title, locale);
  const localizedDesc = L(desc, locale);
  return {
    title: localizedTitle,
    description: localizedDesc,
    alternates: {
      canonical: url,
      languages: languageAlternates(path),
    },
    openGraph: {
      title: localizedTitle,
      description: localizedDesc,
      url,
      images: [{ url: "/og-home.png", width: 1200, height: 630, alt: localizedTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: localizedTitle,
      description: localizedDesc,
      images: ["/og-home.png"],
    },
  };
}

export default function S1DiscretionaryMatcherPage({ locale }: { locale: Locale }) {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const schools = getS1MatcherSchools(locale);
  const districts = getS1MatcherDistricts(locale);
  const presetIds = new Set([213, 154, 128, 309, 3, 399]);
  const initialSchools = [
    ...schools.filter((s) => presetIds.has(s.id)),
    ...schools.filter((s) => !presetIds.has(s.id) && (s.interviewGuide || s.hasDegreeEnrolled)),
    ...schools.filter((s) => !presetIds.has(s.id) && !s.interviewGuide && !s.hasDegreeEnrolled),
  ].slice(0, 30);
  const link = "underline underline-offset-4 decoration-[var(--p-purple)]";

  return (
    <>
      <SiteHeader locale={locale} />
      <main className="mx-auto w-full min-w-0 max-w-5xl space-y-6 px-4 pb-16 pt-8 leading-relaxed text-[var(--p-fg)] sm:px-8 [overflow-wrap:anywhere]">
        <nav className="flex flex-wrap justify-between gap-4 text-sm">
          <div className="flex flex-wrap gap-4">
            <a className={link} href={localeHref("/tools", locale)}>
              {t("← 全部選校工具")}
            </a>
            <a className={link} href={localeHref("/lists/secondary-dse-english", locale)}>
              {t("全港中學名單")}
            </a>
            <a className={link} href={localeHref("/blog/topics/secondary-school-interviews-2027", locale)}>
              {t("40所中學面試指南")}
            </a>
          </div>
          <a className={link} href={localeHref(path, otherLocale(locale))}>
            {locale === "tc" ? "简体" : "繁體"}
          </a>
        </nav>

        <header className="max-w-3xl">
          <h1 className="font-serif text-balance text-3xl font-bold leading-tight md:text-4xl">
            {t(title)}
          </h1>
          <p className="mt-3 text-lg">{t(desc)}</p>
        </header>

        <section className="rounded-2xl border border-stone-300 bg-stone-50/70 p-4 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <strong>{t("2025/2027 年度教育局中一自行分配關鍵日期")}</strong>
            <a className={link} href={S1_OFFICIAL_DATES.sourceUrl}>
              {t("教育局《申請中一自行分配學位家長須知》PDF")}
            </a>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 tabular-nums">
            <div>
              <dt className="text-xs text-[var(--p-secondary)]">{t("自行交表（最多2所）")}</dt>
              <dd className="font-semibold">{t(S1_OFFICIAL_DATES.dpApply)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--p-secondary)]">{t("正取生通知")}</dt>
              <dd className="font-semibold">{S1_OFFICIAL_DATES.offerNotice}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--p-secondary)]">{t("直資取回文件限期")}</dt>
              <dd className="font-semibold">{S1_OFFICIAL_DATES.dssCutoff}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--p-secondary)]">{t("公布派位結果")}</dt>
              <dd className="font-semibold">{S1_OFFICIAL_DATES.finalResult}</dd>
            </div>
          </dl>
        </section>

        <S1DiscretionaryMatcher
          initialSchools={initialSchools}
          totalSchools={schools.length}
          dataUrl={`/api/tool-data/s1-matcher/${locale}`}
          districts={districts}
          locale={locale}
        />

        <ToolGuide slug="s1-discretionary-matcher" locale={locale} />
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}

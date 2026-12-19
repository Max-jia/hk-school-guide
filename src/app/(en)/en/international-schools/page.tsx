import Link from "next/link";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import AdSlot from "@/components/ads/AdSlot";
import {
  INTERNATIONAL_REGION_EN,
  INTERNATIONAL_SCHOOLS,
  INTL_CHECKED_ON,
  INTL_CSV_EN,
  getInternationalSchoolStats,
  type InternationalRegion,
} from "@/lib/international-schools";
import {
  enBreadcrumbJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
} from "@/lib/en-data";
import { SITE_URL } from "@/lib/seo";
import { WEBSITE_ID, serializeJsonLd } from "@/lib/structured-data";

const PATH = "/en/international-schools";
const REGION_ORDER: InternationalRegion[] = [
  "hk_island",
  "kowloon",
  "new_territories",
  "esf",
];

function fmtHkd(value: number): string {
  return `HK$${value.toLocaleString("en-US")}`;
}

export const metadata = enPageMetadata({
  path: PATH,
  title: "Hong Kong International Schools Directory (2026/27): 52 Schools, Fees & Curricula",
  description:
    "Compare verified 2026/27 tuition fees, IB/A-Level/AP curricula, capital levies and debentures across all 52 Hong Kong international, ESF and PIS school profiles.",
  languages: {
    "zh-Hant-HK": "/international-schools",
    "zh-Hans": "/cn/international-schools",
    en: "/en/international-schools",
    "x-default": "/international-schools",
  },
});

export default function EnInternationalSchoolsDirectoryPage() {
  const stats = getInternationalSchoolStats();

  const faqs = [
    {
      question: "How many international schools are included in this directory?",
      answer: `This directory covers ${stats.totalSchools} Hong Kong international, ESF, and Private Independent (PIS) school campuses (${stats.totalGrades} verified grade/stream tuition schedules), including ${stats.esfCount} ESF schools (with Discovery College and Renaissance College), ${stats.byRegion.find((r) => r.region === "hk_island")?.count ?? 0} Hong Kong Island campuses, ${stats.byRegion.find((r) => r.region === "kowloon")?.count ?? 0} Kowloon campuses, and ${stats.byRegion.find((r) => r.region === "new_territories")?.count ?? 0} New Territories & Islands campuses.`,
    },
    {
      question: "What is the median annual tuition across Hong Kong international schools in 2026/27?",
      answer: `Across the ${stats.verified2026Count} campuses with verified 2026/27 schedules, median starting annual tuition is ${fmtHkd(stats.medianStartFee2026)}/year (excluding capital levies, debentures, school buses, meals, and uniforms). Tuition spans from ${fmtHkd(stats.minStartFee2026)}/year up to ${fmtHkd(stats.maxTuitionOverall)}/year at ${stats.highestSchoolNameEn}.`,
    },
    {
      question: "How many schools charge capital levies or offer debentures?",
      answer: `Based on published official documents verified on ${INTL_CHECKED_ON}, ${stats.withCapitalLevyCount} of ${stats.totalSchools} schools disclose a capital levy or facility fee, and ${stats.withDebentureCount} list debenture, capital note, or nomination-right options. Holding a debenture never guarantees admission.`,
    },
  ];

  const schema = enJsonLdGraph([
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}${PATH}#collection`,
      url: `${SITE_URL}${PATH}`,
      name: "Hong Kong International Schools Directory (2026/27, 52 Campuses)",
      description:
        "Individual English fee, levy, curriculum, and peer comparison profiles for 52 Hong Kong international, ESF and PIS schools.",
      inLanguage: "en",
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${SITE_URL}${PATH}#breadcrumb` },
    },
    enBreadcrumbJsonLd(PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "International Schools", path: PATH },
    ]),
    enFaqJsonLd(PATH, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "International Schools (52 Profiles)" },
      ]}
      tcHref="/international-schools"
      scHref="/cn/international-schools"
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        Directory · Verified {INTL_CHECKED_ON} · Sources: EDB Fee Certificates &amp; Official School Sites
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        Hong Kong International Schools Directory (2026/27)
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Browse individual tuition schedules, capital levy rules, debenture flags, official EDB Fee Certificate PDFs, and peer comparisons for all {stats.totalSchools} international, ESF, and PIS schools in Hong Kong.
      </p>

      <EnAnswerCapsule
        title="2026/27 Directory Benchmarks (Tuition Only, HKD)"
        bullets={[
          `Coverage: ${stats.totalSchools} schools (${stats.totalGrades} grade-level schedules) across Hong Kong Island, Kowloon, New Territories & Islands, and the ESF network.`,
          `Starting Tuition Median (${stats.verified2026Count} verified 2026/27 schools): ${fmtHkd(stats.medianStartFee2026)}/year. Top senior tuition reaches ${fmtHkd(stats.maxTuitionOverall)}/year at ${stats.highestSchoolNameEn}.`,
          `ESF Network (${stats.esfCount} campuses): Standard ESF primary tuition is HK$145,000/year (Y1–6) plus a one-time non-refundable HK$38,000 capital levy for new Y1 entrants.`,
          `Curricula & Levies: ${stats.ibCount} IB, ${stats.aLevelCount} GCE A-Level, and ${stats.apCount} US AP campuses; ${stats.withCapitalLevyCount} capital levy flags and ${stats.withDebentureCount} debenture/note options.`,
        ]}
      />

      <div className="my-6 flex flex-wrap gap-3 text-sm">
        <Link
          href="/en/datasets/international-school-fees-2026"
          className="rounded-lg border border-black/30 bg-black/[0.04] px-4 py-2 font-semibold hover:bg-black/10 dark:border-white/30 dark:bg-white/10"
        >
          Full 52-School Comparison Table →
        </Link>
        <Link
          href="/en/guides/international-schools-hong-kong"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Year-1 Cash Flow &amp; Debenture Guide →
        </Link>
        <a
          href={INTL_CSV_EN}
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download 143-Row CSV (EN)
        </a>
      </div>

      {REGION_ORDER.map((region, regionIdx) => {
        const schools = INTERNATIONAL_SCHOOLS.filter((s) => s.region === region).sort(
          (a, b) => a.minFee - b.minFee,
        );
        const regionStat = stats.byRegion.find((r) => r.region === region);
        return (
          <section key={region} id={region} className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-black/10 pb-2 dark:border-white/10">
              <h2 className="font-serif text-2xl font-bold">
                {INTERNATIONAL_REGION_EN[region]}
              </h2>
              <p className="font-mono text-xs text-[var(--p-secondary)]">
                {schools.length} schools · Median start {fmtHkd(regionStat?.medianStartFee ?? 0)}/yr
              </p>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {schools.map((s) => (
                <Link
                  key={s.id}
                  href={`/en/international-schools/${s.id}`}
                  className="flex flex-col justify-between rounded-xl border border-black/15 p-4 no-underline transition-colors hover:bg-black/[0.03] dark:border-white/15 dark:hover:bg-white/[0.04]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-base font-bold leading-snug text-[var(--p-fg)]">
                        {s.nameEn}
                      </h3>
                      {s.feeStatus === "previous_cert" && (
                        <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                          Previous cert
                        </span>
                      )}
                      {s.feeStatus === "2026_calendar" && (
                        <span className="shrink-0 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-900">
                          2026 cal.
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[var(--p-secondary)]">
                      {s.curriculumEn}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-2.5 text-xs dark:border-white/5">
                    <span className="font-mono font-semibold text-[var(--p-fg)]">
                      {s.minFee === s.maxFee
                        ? fmtHkd(s.minFee)
                        : `${fmtHkd(s.minFee)} – ${fmtHkd(s.maxFee)}`}
                    </span>
                    <span className="text-[var(--p-secondary)]">Profile →</span>
                  </div>
                </Link>
              ))}
            </div>
            {regionIdx === 1 && <AdSlot placement="directory_mid" locale="en" />}
          </section>
        );
      })}

      <EnFaqSection items={faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
    </EnglishShell>
  );
}

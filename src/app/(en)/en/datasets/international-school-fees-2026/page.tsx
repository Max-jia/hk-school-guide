import Link from "next/link";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import AdSlot from "@/components/ads/AdSlot";
import {
  INTERNATIONAL_SCHOOLS,
  INTL_CHECKED_ON,
  INTL_CSV_EN,
  INTL_CSV_TC,
  INTL_PRESS_EN,
  getInternationalSchoolStats,
  type InternationalRegion,
} from "@/lib/international-schools";
import {
  enBreadcrumbJsonLd,
  enDatasetJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
} from "@/lib/en-data";
import { SITE_CONTACT_EMAIL, serializeJsonLd } from "@/lib/structured-data";

const PATH = "/en/datasets/international-school-fees-2026";

const REGION_EN: Record<InternationalRegion, string> = {
  hk_island: "Hong Kong Island & Cross-District",
  kowloon: "Kowloon",
  new_territories: "New Territories & Islands",
  esf: "ESF (incl. Discovery & Renaissance Colleges)",
};

function fmtHkd(value: number): string {
  return `HK$${value.toLocaleString("en-US")}`;
}

export const metadata = enPageMetadata({
  path: PATH,
  title: "Hong Kong International School Fees 2026/27 (52 Schools, 143 Schedules)",
  description:
    "Verified 2026/27 tuition fees, IB/A-Level/AP curricula, capital levies and debentures across 52 Hong Kong international and ESF schools from EDB Fee Certificates.",
});

export default function EnInternationalSchoolFeesDatasetPage() {
  const stats = getInternationalSchoolStats();

  const faqs = [
    {
      question: "How much do international schools in Hong Kong cost in 2026/27?",
      answer: `Across the ${stats.verified2026Count} schools with verified 2026/27 schedules, the median starting annual tuition is ${fmtHkd(stats.medianStartFee2026)}, ranging from ${fmtHkd(stats.minStartFee2026)} (Japanese/Korean language streams) up to ${fmtHkd(stats.maxTuitionOverall)} per year at ${stats.highestSchoolNameEn} (Y12–13). ESF primary schools charge HK$145,000 per year for tuition, separate from the one-time capital levy.`,
    },
    {
      question: "What is the difference between a capital levy and a debenture?",
      answer:
        "Capital levies are typically non-refundable annual or one-time infrastructure fees paid by families without a qualifying debenture or nomination right. Debentures (and personal/corporate capital notes) require higher upfront cash but are generally redeemable after withdrawal subject to notice and unpaid-fee rules. Holding a debenture never guarantees admission.",
    },
    {
      question: "Why are AIS and Sear Rogers flagged as 'Previous cert'?",
      answer: `All figures were verified on ${INTL_CHECKED_ON}. At verification time, American International School (AIS) still displayed 2025/26 tuition on its fee page and Sear Rogers International School (SRIS) carried EDB fee certificates effective in 2022–2023. Families should request written current-cohort quotes before applying.`,
    },
    {
      question: "Which Hong Kong international schools offer IBDP, A-Level, or AP?",
      answer: `In this dataset, ${stats.ibCount} schools offer an IB pathway (PYP, MYP, DP or CP — including CIS, GSIS English stream, CDNIS, Malvern, HKA, SISHK, YCIS Secondary and ESF), ${stats.aLevelCount} offer GCE A-Level (including Harrow, Kellett, NAIS and SRIS), and ${stats.apCount} offer US AP courses (including HKIS, AIS and CAIS).`,
    },
  ];

  const schema = enJsonLdGraph([
    enDatasetJsonLd({
      path: PATH,
      name: "Hong Kong International School Tuition Fees, Levies & Curricula (2026/27, 52 Schools)",
      description:
        "Structured official record of 143 grade-level tuition fee schedules across 52 Hong Kong international, ESF and PIS schools cross-checked against EDB Fee Certificates and official school fee pages.",
      dateModified: INTL_CHECKED_ON,
      temporalCoverage: "2026/2027",
      variableMeasured: [
        "Annual Tuition Fee (HKD)",
        "Curriculum Pathway (IB / A-Level / AP / British / US)",
        "Capital Levy & Debenture Requirement Flags",
      ],
      distributions: [
        {
          name: "2026/27 Hong Kong International School Fees CSV (English, 143 rows)",
          contentUrl: INTL_CSV_EN,
          encodingFormat: "text/csv",
        },
        {
          name: "2026/27 Hong Kong International School Fees CSV (Traditional Chinese, 143 rows)",
          contentUrl: INTL_CSV_TC,
          encodingFormat: "text/csv",
        },
        {
          name: "2026/27 Hong Kong International School Fees Media Fact Sheet (English Markdown)",
          contentUrl: INTL_PRESS_EN,
          encodingFormat: "text/markdown",
        },
      ],
    }),
    enBreadcrumbJsonLd(PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "Datasets", path: "/en#datasets" },
      { name: "International School Fees 2026/27", path: PATH },
    ]),
    enFaqJsonLd(PATH, faqs),
  ]);

  const sortedSchools = [...INTERNATIONAL_SCHOOLS].sort((a, b) => a.minFee - b.minFee);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "International School Fees (2026/27)" },
      ]}
      tcHref="/tools/international-school-fees"
      scHref="/cn/tools/international-school-fees"
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        Dataset · Verified {INTL_CHECKED_ON} · Sources: EDB Fee Certificates &amp; Official School Sites
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        Hong Kong International School Tuition Fees &amp; Curricula (2026/27)
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Official tuition comparison across {stats.totalSchools} international, ESF, and Private Independent schools ({stats.totalGrades} grade-level schedules). Tuition fees are strictly separated from capital levies, debentures, school buses, uniforms, and optional exams.
      </p>

      <EnAnswerCapsule
        title="2026/27 International School Fee Benchmarks (Tuition Only, HKD)"
        bullets={[
          `Starting Tuition Median (${stats.verified2026Count} verified 2026/27 schools): ${fmtHkd(stats.medianStartFee2026)}/year. Top senior tuition reaches ${fmtHkd(stats.maxTuitionOverall)}/year at ${stats.highestSchoolNameEn}.`,
          `ESF Network (${stats.esfCount} schools incl. Discovery & Renaissance Colleges): Standard ESF primary tuition is HK$145,000/year (Y1–6) plus a one-time non-refundable capital levy of HK$38,000 for new Y1 entrants.`,
          `Debentures & Capital Levies: ${stats.withDebentureCount} of 52 schools publish debenture, capital note, or nomination-right options; always reconcile refundable vs non-refundable rules with your relocation allowance.`,
          `Curriculum Breadth: ${stats.ibCount} IB schools, ${stats.aLevelCount} GCE A-Level schools, and ${stats.apCount} US AP schools — note that some bilingual or multi-stream schools run distinct fee schedules per stream.`,
        ]}
      />

      <div className="my-6 flex flex-wrap gap-3 text-sm">
        <Link
          href="/en/international-schools"
          className="rounded-lg border border-black/40 bg-black/[0.04] px-4 py-2 font-semibold hover:bg-black/10 dark:border-white/40 dark:bg-white/10"
        >
          52 School Profiles (EN) →
        </Link>
        <a
          href={INTL_CSV_EN}
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download 143-Row CSV (EN)
        </a>
        <a
          href={INTL_PRESS_EN}
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Press Fact Sheet (EN .md)
        </a>
        <a
          href={INTL_CSV_TC}
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          CSV (繁體中文)
        </a>
        <Link
          href="/en/guides/international-schools-hong-kong"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Read Fees, Debentures &amp; IB Guide →
        </Link>
        <Link
          href="/tools/international-school-fees"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Interactive Side-by-Side Filter (繁/简) →
        </Link>
      </div>

      <section className="mt-10">
        <h2 className="font-serif text-2xl font-bold">Regional Fee Summary</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-black/15 dark:border-white/15">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 bg-stone-50 dark:border-white/15 dark:bg-white/5">
                <th className="px-4 py-3 font-semibold">Region / Group</th>
                <th className="px-4 py-3 font-semibold">Schools</th>
                <th className="px-4 py-3 font-semibold">Median Starting Fee</th>
                <th className="px-4 py-3 font-semibold">Tuition Range (All Grades)</th>
              </tr>
            </thead>
            <tbody>
              {stats.byRegion.map((row) => (
                <tr key={row.region} className="border-b border-black/10 last:border-b-0 dark:border-white/10">
                  <td className="px-4 py-3 font-medium">{REGION_EN[row.region]}</td>
                  <td className="px-4 py-3 font-mono">{row.count}</td>
                  <td className="px-4 py-3 font-mono">{fmtHkd(row.medianStartFee)}</td>
                  <td className="px-4 py-3 font-mono">
                    {fmtHkd(row.minFee)} – {fmtHkd(row.maxFee)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">
          Full 52-School Tuition &amp; Curriculum Schedule (Sorted by Starting Fee)
        </h2>
        <p className="mt-1 text-sm text-[var(--p-secondary)]">
          Click &ldquo;EDB Cert&rdquo; for the official Education Bureau Fee Certificate PDF or &ldquo;School Site&rdquo; for live debenture/levy policies.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-black/15 dark:border-white/15">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-black/15 bg-stone-50 dark:border-white/15 dark:bg-white/5">
                <th className="px-3 py-3 font-semibold">School</th>
                <th className="px-3 py-3 font-semibold">Region</th>
                <th className="px-3 py-3 font-semibold">Curriculum</th>
                <th className="px-3 py-3 font-semibold">Annual Tuition (HKD)</th>
                <th className="px-3 py-3 font-semibold">Cohort</th>
                <th className="px-3 py-3 font-semibold">Sources &amp; Deep Dive</th>
              </tr>
            </thead>
            <tbody>
              {sortedSchools.map((s) => (
                <tr key={s.id} className="border-b border-black/10 last:border-b-0 dark:border-white/10">
                  <td className="px-3 py-2.5 font-medium">
                    <Link
                      href={`/en/international-schools/${s.id}`}
                      className="underline underline-offset-2"
                    >
                      {s.nameEn}
                    </Link>
                  </td>
                  <td className="px-3 py-2.5 text-[var(--p-secondary)]">
                    {s.region === "hk_island"
                      ? "HK Island"
                      : s.region === "kowloon"
                        ? "Kowloon"
                        : s.region === "new_territories"
                          ? "NT / Islands"
                          : "ESF"}
                  </td>
                  <td className="px-3 py-2.5 text-[var(--p-secondary)]">{s.curriculumEn}</td>
                  <td className="px-3 py-2.5 font-mono font-semibold whitespace-nowrap">
                    {s.minFee === s.maxFee
                      ? fmtHkd(s.minFee)
                      : `${fmtHkd(s.minFee)} – ${fmtHkd(s.maxFee)}`}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {s.feeStatus === "previous_cert" ? (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        Previous cert
                      </span>
                    ) : s.feeStatus === "2026_calendar" ? (
                      <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[11px] font-semibold text-sky-900">
                        2026/27 cal.
                      </span>
                    ) : (
                      "2026/27"
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                      <a
                        href={s.feeCertificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        EDB Cert
                      </a>
                      <a
                        href={s.schoolFeesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        School Site
                      </a>
                      {s.reportSlugs[0] && (
                        <Link href={`/reports/${s.reportSlugs[0]}`} className="underline">
                          Report (ZH)
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        id="cite"
        className="mt-12 rounded-xl border border-black/15 bg-stone-50/70 p-5 text-sm leading-6 dark:border-white/15 dark:bg-white/[0.03]"
      >
        <h2 className="font-serif text-xl font-bold">
          Cite &amp; Reuse This Dataset (CC BY-NC 4.0)
        </h2>
        <p className="mt-2 text-[var(--p-secondary)]">
          Journalists, researchers, and relocation writers may cite or republish extracts from this dataset under CC BY-NC 4.0 with attribution, cohort caveats (including <code className="text-xs">previous_cert</code> flags on AIS and SRIS), and a link back to this page.
        </p>
        <div className="mt-3 space-y-3">
          <div>
            <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
              Newsroom / Academic Citation
            </p>
            <p className="mt-1 rounded-lg border border-black/10 bg-white px-3 py-2 font-mono text-xs leading-5 dark:border-white/10 dark:bg-black/30">
              HK School Guide (2026). Hong Kong International School Tuition Fees, Levies &amp; Curricula (2026/27, 52 Schools). Verified against EDB Fee Certificates on {INTL_CHECKED_ON}. https://hkschool.guide{PATH}
            </p>
          </div>
          <div>
            <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
              Markdown Attribution Snippet
            </p>
            <pre className="mt-1 overflow-x-auto rounded-lg border border-black/10 bg-white px-3 py-2 font-mono text-xs leading-5 dark:border-white/10 dark:bg-black/30">
              <code>{`Source: [HK School Guide 2026/27 International School Fees Dataset](https://hkschool.guide${PATH}) (CC BY-NC 4.0, verified from EDB Fee Certificates)`}</code>
            </pre>
          </div>
          <p className="text-xs text-[var(--p-secondary)]">
            Need a quick fact-check or raw breakdown for a story? Email{" "}
            <a
              href={`mailto:${SITE_CONTACT_EMAIL}`}
              className="font-medium underline underline-offset-2"
            >
              {SITE_CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
      </section>

      <AdSlot placement="tool_after_result" locale="en" />
      <EnFaqSection items={faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
    </EnglishShell>
  );
}

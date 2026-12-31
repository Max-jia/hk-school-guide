import Link from "next/link";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import AdSlot from "@/components/ads/AdSlot";
import {
  enBreadcrumbJsonLd,
  enDatasetJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
  getEnSecondaryDataset,
} from "@/lib/en-data";
import { serializeJsonLd } from "@/lib/structured-data";

const PATH = "/en/datasets/secondary-emi-dse-2026";

export const metadata = enPageMetadata({
  path: PATH,
  title: "Hong Kong Secondary Schools EMI & DSE Transparency Dataset (439 Schools)",
  description:
    "2026/27 Secondary School Profiles cross-check across 439 Hong Kong secondary schools: 1,733 S1 classes, 56 DSS schools, 51.7% listing maths under English for 2027/28, and 7 disclosure tiers.",
  ogImage: "/data/secondary-emi-dse-2026-tc.png",
});

export default function EnSecondaryEmiDatasetPage() {
  const { meta, summary, scopeBreakdown, districts } = getEnSecondaryDataset();

  const faqs = [
    {
      question: "How many Hong Kong secondary schools use English as the medium of instruction for mathematics?",
      answer: `Out of ${summary.totalSchools} Secondary School Profiles 2026/27 records covered, ${summary.emiMath} schools (${summary.emiMathPct}%) list maths in the English column of their 2027/28 junior secondary plans, ${summary.mixMath} schools (${summary.mixMathPct}%) list maths only in the class/group column of those two columns, and ${summary.cmiMath} schools (${summary.cmiMathPct}%) do not list maths in either column.`,
    },
    {
      question: "Why does hkschool.guide separate university offers from bachelor's degree enrolment?",
      answer: `Only ${summary.degreeEnrolled} schools (${summary.degreeEnrolledPct}%) disclose bachelor’s degree enrolment counts or percentages, whereas ${summary.offerOrIntent} schools (${((summary.offerOrIntent / summary.totalSchools) * 100).toFixed(1)}%) report offers or further-study intentions, and ${summary.pending} schools (${summary.pendingPct}%) remain pending primary verification. Mixing offers with actual enrolment inflates apparent progression rates.`,
    },
    {
      question: "Which Hong Kong districts have zero DSS secondary schools?",
      answer: `Three New Territories districts have 0 Direct Subsidy Scheme (DSS) secondary schools: ${summary.zeroDssDistrictsEn.join(", ")}. All 56 DSS secondary schools sit across the remaining 15 districts.`,
    },
  ];

  const schema = enJsonLdGraph([
    enDatasetJsonLd({
      path: PATH,
      name: "Hong Kong 18-District Secondary School Medium of Instruction & DSE Outcome Transparency (2026/27, 439 Schools)",
      description:
        "School-by-school cross-verification of 439 Government, Aided, Caput, and DSS secondary schools in Hong Kong covering S1 class counts, mathematics EMI status, and 7 graduate-outcome disclosure scopes.",
      dateModified: meta.subjectsCheckedOn,
      temporalCoverage: "2024-09/2028-08",
      variableMeasured: [
        "Total Secondary Schools",
        "S1 Class Count",
        "2027/28 plans listing maths under English",
        "Actual Bachelor's Degree Enrolment Disclosure Count",
        "Pending Primary Verification Count",
      ],
      distributions: [
        {
          name: "18-District Summary CSV (Traditional Chinese)",
          contentUrl: "/data/secondary-emi-dse-2026-districts-tc.csv",
          encodingFormat: "text/csv",
        },
        {
          name: "439-School Microdata CSV (Traditional Chinese)",
          contentUrl: "/data/secondary-emi-dse-2026-schools-tc.csv",
          encodingFormat: "text/csv",
        },
        {
          name: "Dataset Briefing PDF (Traditional Chinese)",
          contentUrl: "/data/secondary-emi-dse-2026-tc.pdf",
          encodingFormat: "application/pdf",
        },
      ],
    }),
    enBreadcrumbJsonLd(PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "Datasets", path: "/en#datasets" },
      { name: "Secondary EMI & DSE 2026", path: PATH },
    ]),
    enFaqJsonLd(PATH, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "Secondary EMI & DSE 2026" },
      ]}
      tcHref="/lists/secondary-emi-dse-2026"
      scHref="/cn/lists/secondary-emi-dse-2026"
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        Dataset · Subjects checked {meta.subjectsCheckedOn} · Source: CHSC SSP 2026/27 &amp; School Annual Reports
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        Hong Kong Secondary Schools EMI &amp; DSE Transparency Dataset (439 Schools)
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Hong Kong publishes no official Band 1/2/3 secondary school rankings. This dataset compiles every school in the official Secondary School Profiles 2026/27 ({summary.kinds.aided} Aided, {summary.kinds.dss} DSS, {summary.kinds.gov} Government, {summary.kinds.caput} Caput) across all 18 districts, auditing 2027/28 planned junior maths provision and graduate-outcome disclosure comparability.
      </p>

      <EnAnswerCapsule
        title="Key Verified Findings (439 Secondary Schools, 1,733 S1 Classes)"
        bullets={[
          `${summary.emiMath} of ${summary.totalSchools} schools (${summary.emiMathPct}%) list maths in the English column of their 2027/28 junior secondary plans; ${summary.mixMath} (${summary.mixMathPct}%) list maths only in the class/group column; ${summary.cmiMath} (${summary.cmiMathPct}%) list maths in neither column.`,
          `${summary.hasExam} schools (${summary.hasExamPct}%) carry identifiable public exam or post-S6 progression records, while ${summary.pending} schools (${summary.pendingPct}%) remain pending primary verification.`,
          `Only ${summary.degreeEnrolled} schools (${summary.degreeEnrolledPct}%) disclose verified bachelor's degree enrolment figures; comparing them directly against schools that publish only offers (${summary.offerOrIntent} schools) creates denominator bias.`,
        ]}
      />

      <div className="my-6 flex flex-wrap gap-3 text-sm">
        <a
          href="/data/secondary-emi-dse-2026-districts-tc.csv"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download 18-District CSV
        </a>
        <a
          href="/data/secondary-emi-dse-2026-schools-tc.csv"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download 439-School CSV
        </a>
        <a
          href="/data/secondary-emi-dse-2026-tc.pdf"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download Report PDF
        </a>
        <Link
          href="/lists/secondary-emi-dse-2026"
          className="rounded-lg bg-[var(--p-fg)] px-4 py-2 font-medium text-[var(--p-bg)] no-underline"
        >
          Open Interactive 439-School Table (TC) →
        </Link>
      </div>

      <section className="mt-10">
        <h2 className="font-serif text-2xl font-bold">Seven Graduate-Outcome Disclosure Scopes</h2>
        <div className="mt-4 w-full min-w-0 max-w-full overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 dark:border-white/15">
                <th className="py-2.5 pr-4 font-semibold">Disclosure Scope</th>
                <th className="py-2.5 pr-4 font-semibold">Schools</th>
                <th className="py-2.5 pr-4 font-semibold">Share</th>
                <th className="py-2.5 font-semibold">Methodological Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {scopeBreakdown.map((item) => (
                <tr key={item.zhScope}>
                  <td className="py-2.5 pr-4 font-medium">{item.label}</td>
                  <td className="py-2.5 pr-4 font-mono">{item.count}</td>
                  <td className="py-2.5 pr-4 font-mono">{item.pct}%</td>
                  <td className="py-2.5 text-[var(--p-secondary)]">{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">18-District Breakdown (All 439 Secondary Schools)</h2>
        <div className="mt-4 w-full min-w-0 max-w-full overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 dark:border-white/15">
                <th className="py-2.5 pr-3 font-semibold">District</th>
                <th className="py-2.5 pr-3 font-semibold">Schools</th>
                <th className="py-2.5 pr-3 font-semibold">S1 Classes</th>
                <th className="py-2.5 pr-3 font-semibold">DSS</th>
                <th className="py-2.5 pr-3 font-semibold">Maths under English (2027/28 plans)</th>
                <th className="py-2.5 pr-3 font-semibold">Degree Enrolled</th>
                <th className="py-2.5 pr-3 font-semibold">Pending</th>
                <th className="py-2.5 font-semibold">District Guide</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {districts.map((d) => (
                <tr key={d.slug}>
                  <td className="py-2.5 pr-3 font-medium">{d.en}</td>
                  <td className="py-2.5 pr-3 font-mono">{d.total}</td>
                  <td className="py-2.5 pr-3 font-mono">{d.s1Classes}</td>
                  <td className="py-2.5 pr-3 font-mono">{d.dssCount}</td>
                  <td className="py-2.5 pr-3 font-mono">
                    {d.emiMath} ({d.emiMathPct}%)
                  </td>
                  <td className="py-2.5 pr-3 font-mono">
                    {d.degreeEnrolled} ({d.degreeEnrolledPct}%)
                  </td>
                  <td className="py-2.5 pr-3 font-mono">{d.pending}</td>
                  <td className="py-2.5">
                    <Link href={`/en/districts/${d.slug}`} className="underline underline-offset-4">
                      View {d.en} →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdSlot placement="directory_mid" locale="en" />
      <div className="my-6 flex flex-wrap gap-4 text-sm">
        <a className="underline underline-offset-4" href="https://www.chsc.hk/ssp2026/">Secondary School Profiles</a>
      </div>
      <p className="my-4 text-sm leading-6">
        Of 439 schools, 437 reported a 2026/27 S1 class count. For 2027/28, 12 schools list maths in both the English and class/group columns. We count each of those schools once under English. Check which forms and groups are covered before applying.
        {" "}<a className="underline" href={meta.sources[1].url}>Archived government source (ZIP)</a>
      </p>
      <EnFaqSection items={faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
    </EnglishShell>
  );
}

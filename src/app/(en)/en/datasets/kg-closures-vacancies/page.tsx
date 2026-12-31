import Link from "next/link";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import AdSlot from "@/components/ads/AdSlot";
import {
  enBreadcrumbJsonLd,
  enDatasetJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
  getEnKgDataset,
} from "@/lib/en-data";
import { serializeJsonLd } from "@/lib/structured-data";

const PATH = "/en/datasets/kg-closures-vacancies";

export const metadata = enPageMetadata({
  path: PATH,
  title: "Hong Kong Kindergarten Closures & K1 Vacancies Dataset (2015–2026/27)",
  description:
    "Ten-year EDB kindergarten enrolment series (2015–2025), 110 closures over 5 academic years, and 2026/27 K1–K3 vacancy rates across 708 site records.",
  ogImage: "/data/kg-closures-vacancies-tc.png",
});

export default function EnKgDatasetPage() {
  const {
    meta,
    yearly,
    firstYear,
    latestYear,
    totalClosuresFiveYr,
    vacancySnapshots,
    districts,
  } = getEnKgDataset();
  const v26 = vacancySnapshots["2026_27"];

  const faqs = [
    {
      question: "How much has Hong Kong kindergarten enrolment fallen since 2015?",
      answer: `Official EDB enrolment statistics show K1 enrolment contracted from ${firstYear.k1Enrolment.toLocaleString()} in ${firstYear.year} to ${latestYear.k1Enrolment.toLocaleString()} in ${latestYear.year}, while total day-kindergarten enrolment dropped from ${firstYear.enrolment.toLocaleString()} to ${latestYear.enrolment.toLocaleString()} and total kindergartens declined from ${firstYear.schoolsTotal} to ${latestYear.schoolsTotal}.`,
    },
    {
      question: "How many kindergartens closed in Hong Kong recently?",
      answer: `Across 2020/21 to 2024/25 (compiling LegCo LCQ20 Annex 1 and EDB089 Finance Committee replies), ${totalClosuresFiveYr} kindergartens ceased operation (including mergers and relocations, while 7 new registrations also appeared in 2024/25).`,
    },
    {
      question: "How many site records listed K1 vacancies on 3 November 2026?",
      answer: `On 3 November 2026, ${v26.k1Y} out of ${v26.totalSchools} site records (${v26.k1YPct}%) still listed K1 vacancies in EDB's published register, ${v26.k1P} indicated waiting lists were being processed, and ${v26.k1N} were full.`,
    },
  ];

  const schema = enJsonLdGraph([
    enDatasetJsonLd({
      path: PATH,
      name: "Hong Kong Kindergarten Closures, Enrolment Contraction & 18-District K1–K3 Vacancies (2015–2026/27)",
      description:
        "Compiled from EDB Enrolment Statistics 2025/26, LegCo written replies on kindergarten closures, and 2024/25–2026/27 Scheme K1–K3 vacancy registers (708 site records).",
      dateModified: "2026-12-31",
      temporalCoverage: "2015/2027",
      variableMeasured: [
        "Day Kindergarten Count & Total Enrolment",
        "K1 Enrolment & Unused Approved Places",
        "5-Year Kindergarten Closures by District",
        "Scheme Kindergarten K1–K3 Vacancy Status (708 Site Records)",
      ],
      distributions: [
        {
          name: "18-District Kindergarten Closures & Vacancies CSV",
          contentUrl: "/data/kg-closures-vacancies-districts-tc.csv",
          encodingFormat: "text/csv",
        },
        {
          name: "708-Record K1–K3 Vacancy Roster CSV",
          contentUrl: "/data/kg-closures-vacancies-schools-tc.csv",
          encodingFormat: "text/csv",
        },
        {
          name: "Dataset Briefing PDF",
          contentUrl: "/data/kg-closures-vacancies-tc.pdf",
          encodingFormat: "application/pdf",
        },
      ],
    }),
    enBreadcrumbJsonLd(PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "Datasets", path: "/en#datasets" },
      { name: "Kindergarten Closures & Vacancies", path: PATH },
    ]),
    enFaqJsonLd(PATH, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "Kindergarten Closures & Vacancies" },
      ]}
      tcHref="/lists/kg-closures-vacancies"
      scHref="/cn/lists/kg-closures-vacancies"
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        Dataset · Checked {meta.checkedOn} · Sources: EDB Enrolment 2025/26, LegCo LCQ20 &amp; EDB089, EDB Vacancy CSVs
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        Hong Kong Kindergarten Closures &amp; K1 Vacancies Dataset (2015–2026/27)
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Combines ten years of Education Bureau enrolment data (2015–2025), Legislative Council closure records, and the November 2026 vacancy register covering {v26.totalSchools} site records for 701 school numbers. Seven numbers have two site codes each.
      </p>

      <EnAnswerCapsule
        title="Key Verified Findings"
        bullets={[
          `K1 student headcount dropped by ${(firstYear.k1Enrolment - latestYear.k1Enrolment).toLocaleString()} (-${(((firstYear.k1Enrolment - latestYear.k1Enrolment) / firstYear.k1Enrolment) * 100).toFixed(1)}%) between ${firstYear.year} (${firstYear.k1Enrolment.toLocaleString()}) and ${latestYear.year} (${latestYear.k1Enrolment.toLocaleString()}).`,
          `System-wide unused approved places reached ${latestYear.unused.toLocaleString()} (${latestYear.unusedPct}% of ${latestYear.accommodation.toLocaleString()} places) in ${latestYear.year}.`,
          `${totalClosuresFiveYr} kindergartens closed over the 5 academic years from 2020/21 to 2024/25, while ${v26.k1YPct}% (${v26.k1Y}/${v26.totalSchools}) of site records listed a K1 vacancy on 3 November 2026.`,
        ]}
      />

      <div className="my-6 flex flex-wrap gap-3 text-sm">
        <a
          href="/data/kg-closures-vacancies-districts-tc.csv"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download 18-District CSV
        </a>
        <a
          href="/data/kg-closures-vacancies-schools-tc.csv"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download 708-Record Vacancy CSV
        </a>
        <a
          href="/data/kg-closures-vacancies-tc.pdf"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download Report PDF
        </a>
        <Link
          href="/lists/kg-closures-vacancies"
          className="rounded-lg bg-[var(--p-fg)] px-4 py-2 font-medium text-[var(--p-bg)] no-underline"
        >
          Open Interactive 708-Record Finder (TC) →
        </Link>
      </div>

      <section className="mt-10">
        <h2 className="font-serif text-2xl font-bold">Territory-Wide Enrolment &amp; Unused Places (2015–2025)</h2>
        <div className="mt-4 w-full min-w-0 max-w-full overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 dark:border-white/15">
                <th className="py-2 pr-3 font-semibold">Year</th>
                <th className="py-2 pr-3 font-semibold">Day KGs</th>
                <th className="py-2 pr-3 font-semibold">Total Places</th>
                <th className="py-2 pr-3 font-semibold">Total Enrolment</th>
                <th className="py-2 pr-3 font-semibold">K1 Enrolment</th>
                <th className="py-2 font-semibold">Unused Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {yearly.map((y) => (
                <tr key={y.year}>
                  <td className="py-2 pr-3 font-mono font-medium">{y.year}</td>
                  <td className="py-2 pr-3 font-mono">{y.schoolsTotal.toLocaleString()}</td>
                  <td className="py-2 pr-3 font-mono">{y.accommodation.toLocaleString()}</td>
                  <td className="py-2 pr-3 font-mono">{y.enrolment.toLocaleString()}</td>
                  <td className="py-2 pr-3 font-mono">{y.k1Enrolment.toLocaleString()}</td>
                  <td className="py-2 font-mono">{y.unusedPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">18-District Closures &amp; 2026/27 K1 Vacancy Summary</h2>
        <div className="mt-4 w-full min-w-0 max-w-full overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 dark:border-white/15">
                <th className="py-2.5 pr-3 font-semibold">District</th>
                <th className="py-2.5 pr-3 font-semibold">5-Yr Closures</th>
                <th className="py-2.5 pr-3 font-semibold">2025 Unused %</th>
                <th className="py-2.5 pr-3 font-semibold">2026/27 Scheme KGs</th>
                <th className="py-2.5 pr-3 font-semibold">K1 Vacancies</th>
                <th className="py-2.5 pr-3 font-semibold">K1 Full</th>
                <th className="py-2.5 font-semibold">District Page</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {districts.map((d) => (
                <tr key={d.slug}>
                  <td className="py-2.5 pr-3 font-medium">{d.en}</td>
                  <td className="py-2.5 pr-3 font-mono">{d.closures.fiveYearTotal}</td>
                  <td className="py-2.5 pr-3 font-mono">{d.enrolment2025.unusedPct}%</td>
                  <td className="py-2.5 pr-3 font-mono">{d.vacancy2026_27.total}</td>
                  <td className="py-2.5 pr-3 font-mono">
                    {d.vacancy2026_27.k1Y} ({d.vacancy2026_27.k1YPct}%)
                  </td>
                  <td className="py-2.5 pr-3 font-mono">{d.vacancy2026_27.k1N}</td>
                  <td className="py-2.5">
                    <Link href={`/en/districts/${d.slug}`} className="underline underline-offset-4">
                      {d.en} →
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
        <a className="underline underline-offset-4" href="https://www.edb.gov.hk/attachment/tc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/K1-K3_vacancy_information_tc_202627.csv">Education Bureau vacancy register, 3 November 2026 (CSV)</a>
      </div>
      <EnFaqSection items={faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
    </EnglishShell>
  );
}

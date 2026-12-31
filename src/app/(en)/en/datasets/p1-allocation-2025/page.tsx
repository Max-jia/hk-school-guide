import Link from "next/link";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import AdSlot from "@/components/ads/AdSlot";
import {
  enBreadcrumbJsonLd,
  enDatasetJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
  getEnP1Dataset,
} from "@/lib/en-data";
import { serializeJsonLd } from "@/lib/structured-data";

const PATH = "/en/datasets/p1-allocation-2025";

export const metadata = enPageMetadata({
  path: PATH,
  title: "Hong Kong Primary One Central Allocation Part B Results (2024–2025, All 36 Nets)",
  description:
    "Official EDB Report on Primary One Admission 2024–2025 Appendix V(a) net-by-net results across all 36 POA school nets, plus 2015–2025 territory totals.",
  ogImage: "/data/p1-part-b-2024-25-tc.png",
});

export default function EnP1AllocationDatasetPage() {
  const { meta, systemTotals, firstSystem, latestSystem, totals25, netRows } = getEnP1Dataset();

  const faqs = [
    {
      question: "What share of children received one of their top three choices in POA Part B (2025)?",
      answer: `Across all 36 home school nets in Central Allocation Part B in 2025 (${totals25.partBTotal.toLocaleString()} allocated applicants), ${totals25.top3.toLocaleString()} children (${totals25.top3Pct}%) were allocated one of their first three choices, ${totals25.r4to10.toLocaleString()} received their 4th–10th choices, and ${totals25.beyond10.toLocaleString()} were allocated beyond the 10th choice.`,
    },
    {
      question: "Does a higher Part B Top-3 percentage mean any individual school is easier to enter?",
      answer:
        "No. Official EDB Appendix V(a) statistics aggregate all Part B applicants residing inside a school net. EDB's published annual reports do not release school-by-school application counts or choice popularity ratios, so net-level Top-3 rates must never be treated as individual school odds.",
    },
    {
      question: "Why has total Primary One allocation fallen since 2018?",
      answer: `Territory-wide total POA allocations (Discretionary Places + Central Allocation) declined from ${firstSystem.totalAllocated.toLocaleString()} in ${firstSystem.year} (peaking at 56,648 in 2018) to ${latestSystem.totalAllocated.toLocaleString()} in ${latestSystem.year}.`,
    },
  ];

  const schema = enJsonLdGraph([
    enDatasetJsonLd({
      path: PATH,
      name: "Hong Kong Primary One Admission (POA) Central Allocation Part B Results by School Net (2024–2025)",
      description:
        "Verified choice-band outcomes across all 36 Primary One school nets compiled from EDB POA Annual Reports 2024 & 2025, paired with 2015–2025 system totals.",
      dateModified: "2026-12-31",
      temporalCoverage: "2015/2025",
      variableMeasured: [
        "POA Central Allocation Part B Top-3 Choice Share (%)",
        "POA Part B 4th-10th and Beyond-10th Choice Counts",
        "2015–2025 Territory-Wide Discretionary vs Central Allocations",
      ],
      distributions: [
        {
          name: "36 School Nets Part B 2024–2025 CSV (Traditional Chinese)",
          contentUrl: "/data/p1-part-b-2024-25-tc.csv",
          encodingFormat: "text/csv",
        },
        {
          name: "POA Part B Report PDF (Traditional Chinese)",
          contentUrl: "/data/p1-part-b-2024-25-tc.pdf",
          encodingFormat: "application/pdf",
        },
      ],
    }),
    enBreadcrumbJsonLd(PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "Datasets", path: "/en#datasets" },
      { name: "POA Part B Allocation 2025", path: PATH },
    ]),
    enFaqJsonLd(PATH, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "POA Part B Allocation (2024–2025)" },
      ]}
      tcHref="/lists/p1-allocation-2025"
      scHref="/cn/lists/p1-allocation-2025"
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        Dataset · Last Verified {meta.last_verified} · Sources: EDB Report on POA 2024 &amp; 2025 (Appendix V)
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        Hong Kong Primary One Central Allocation Part B Results (All 36 Nets)
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Direct compilation of Appendix V(a) and V(b) from the Education Bureau&apos;s annual reports on Primary One Admission. Allows families to inspect how home-net choice satisfaction varies across all 36 school nets without inventing individual school demand scores.
      </p>

      <EnAnswerCapsule
        title="2025 Allocation Summary &amp; Statistical Boundaries"
        bullets={[
          `2025 Central Allocation Part B (${totals25.partBTotal.toLocaleString()} home-net placements): ${totals25.top3.toLocaleString()} Top-3 (${totals25.top3Pct}%), ${totals25.r4to10.toLocaleString()} 4th–10th choices, ${totals25.beyond10.toLocaleString()} beyond 10th.`,
          `Territory-wide POA total (Discretionary + Central) fell from ${firstSystem.totalAllocated.toLocaleString()} (${firstSystem.year}) to ${latestSystem.totalAllocated.toLocaleString()} (${latestSystem.year}).`,
          `Scope caution: Appendix V(a) tracks home-net placements for participating applicants, while Appendix V(b) reports system-wide totals; school-by-school demand ratios are not published by EDB.`,
        ]}
      />

      <div className="my-6 flex flex-wrap gap-3 text-sm">
        <a
          href="/data/p1-part-b-2024-25-tc.csv"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download 36-Net CSV
        </a>
        <a
          href="/data/p1-part-b-2024-25-tc.pdf"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download Report PDF
        </a>
        <Link
          href="/lists/p1-allocation-2025"
          className="rounded-lg bg-[var(--p-fg)] px-4 py-2 font-medium text-[var(--p-bg)] no-underline"
        >
          Open Interactive 36-Net Report (TC) →
        </Link>
      </div>

      <section className="mt-10">
        <h2 className="font-serif text-2xl font-bold">All 36 Primary One School Nets: 2025 Part B Outcomes</h2>
        <div className="mt-4 w-full min-w-0 max-w-full overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 dark:border-white/15">
                <th className="py-2.5 pr-3 font-semibold">Net</th>
                <th className="py-2.5 pr-3 font-semibold">District</th>
                <th className="py-2.5 pr-3 font-semibold">2025 Part B Total</th>
                <th className="py-2.5 pr-3 font-semibold">Top 3 (%)</th>
                <th className="py-2.5 pr-3 font-semibold">4th–10th</th>
                <th className="py-2.5 pr-3 font-semibold">Beyond 10</th>
                <th className="py-2.5 font-semibold">YoY Top-3 Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {netRows.map((r) => (
                <tr key={r.net}>
                  <td className="py-2 pr-3 font-mono font-semibold">{r.net}</td>
                  <td className="py-2 pr-3">
                    {r.districtSlug ? (
                      <Link href={`/en/districts/${r.districtSlug}`} className="underline underline-offset-4">
                        {r.districtEn}
                      </Link>
                    ) : (
                      r.districtEn
                    )}
                  </td>
                  <td className="py-2 pr-3 font-mono">{r.partBTotal25.toLocaleString()}</td>
                  <td className="py-2 pr-3 font-mono">
                    {r.homeNetTop3.toLocaleString()} ({r.top3Pct25}%)
                  </td>
                  <td className="py-2 pr-3 font-mono">{r.homeNet4to10.toLocaleString()}</td>
                  <td className="py-2 pr-3 font-mono">{r.homeNetBeyond10.toLocaleString()}</td>
                  <td className="py-2 font-mono">
                    {r.yoyPpDelta >= 0 ? `+${r.yoyPpDelta} pp` : `${r.yoyPpDelta} pp`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">Territory-Wide POA Annual Totals (2015–2025)</h2>
        <div className="mt-4 w-full min-w-0 max-w-full overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 dark:border-white/15">
                <th className="py-2 pr-3 font-semibold">Year</th>
                <th className="py-2 pr-3 font-semibold">Discretionary Places</th>
                <th className="py-2 pr-3 font-semibold">Central Allocation</th>
                <th className="py-2 font-semibold">Total Allocated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {systemTotals.map((row) => (
                <tr key={row.year}>
                  <td className="py-2 pr-3 font-mono font-medium">{row.year}</td>
                  <td className="py-2 pr-3 font-mono">{row.discretionaryAllocated.toLocaleString()}</td>
                  <td className="py-2 pr-3 font-mono">{row.centralAllocated.toLocaleString()}</td>
                  <td className="py-2 font-mono font-semibold">{row.totalAllocated.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdSlot placement="directory_mid" locale="en" />
      <div className="my-6 flex flex-wrap gap-4 text-sm">
        <a className="underline underline-offset-4" href="https://www.edb.gov.hk/attachment/en/edu-system/primary-secondary/spa-systems/primary-1-admission/POA%202024_Annual%20Report.pdf#page=33">2024 Primary One Admission report, Appendix V(a)</a>
        <a className="underline underline-offset-4" href="https://www.edb.gov.hk/attachment/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/Annual%20Report.pdf#page=33">2025 Primary One Admission report, Appendix V(a)</a>
      </div>
      <EnFaqSection items={faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
    </EnglishShell>
  );
}

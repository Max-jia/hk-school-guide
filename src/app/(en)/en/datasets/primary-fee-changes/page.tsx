import Link from "next/link";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import AdSlot from "@/components/ads/AdSlot";
import {
  enBreadcrumbJsonLd,
  enDatasetJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
  getEnFeeDataset,
} from "@/lib/en-data";
import { serializeJsonLd } from "@/lib/structured-data";

const PATH = "/en/datasets/primary-fee-changes";

export const metadata = enPageMetadata({
  path: PATH,
  title: "Hong Kong DSS & Private Primary School Tuition Fees (5-Year Record, 93 Schools)",
  description:
    "2022/23–2026/27 Primary 1 annual tuition across 93 Hong Kong DSS and private primary schools (95 programmes), verified from EDB Fee Certificates and annual DSS schedules.",
  ogImage: "/data/primary-fee-changes-tc.png",
});

export default function EnPrimaryFeeDatasetPage() {
  const fee = getEnFeeDataset();
  const topPrivate = fee.rowsSortedByFeeDesc.filter((r) => r.kindEn === "Private").slice(0, 12);

  const faqs = [
    {
      question: "What is the median annual fee for DSS vs Private primary schools in Hong Kong (2026/27)?",
      answer: `Across records with verified 2026/27 Primary 1 annual tuition, the ${fee.dss2026.verifiedRows} Direct Subsidy Scheme (DSS) primary schools have a median fee of HK$${fee.dss2026.median.toLocaleString()} (ranging from HK$${fee.dss2026.min.toLocaleString()} to HK$${fee.dss2026.max.toLocaleString()}), while the ${fee.private2026.verifiedRows} verified Private primary programmes have a median of HK$${fee.private2026.median.toLocaleString()} (ranging from HK$${fee.private2026.min.toLocaleString()} to HK$${fee.private2026.max.toLocaleString()}).`,
    },
    {
      question: "Why are there 95 rows for 93 schools in this fee dataset?",
      answer:
        "Two Private primary schools run distinct fee schedules by curriculum stream (local vs international sections). Splitting those into separate rows avoids mixing unrelated fee bands and prevents confusing grade-promotion step-ups with same-grade fee increases.",
    },
    {
      question: "Are capital levies, debentures, or bus fees included in these figures?",
      answer:
        "No. Every figure represents official approved Primary 1 annual tuition verified from EDB Fee Certificates, annual DSS fee schedules, or Primary School Profiles. Compulsory capital levies, debentures, uniforms, and transport charges should be verified separately with each school.",
    },
  ];

  const schema = enJsonLdGraph([
    enDatasetJsonLd({
      path: PATH,
      name: "Five-Year Primary 1 Tuition Fee History Across 93 HK DSS & Private Primary Schools (2022/23–2026/27)",
      description:
        "Multi-year longitudinal record of approved P1 tuition across 93 Hong Kong DSS and Private primary schools (95 curriculum streams) grounded in EDB Fee Certificates and official fee schedules.",
      dateModified: "2026-12-16",
      temporalCoverage: "2022/2027",
      variableMeasured: [
        "Annual Primary 1 Tuition Fee (HKD)",
        "4-Year Fee Change (HKD and Percentage)",
        "DSS vs Private Fee Distribution",
      ],
      distributions: [
        {
          name: "93-School Primary Fee History CSV (Traditional Chinese)",
          contentUrl: "/data/primary-fee-changes-tc.csv",
          encodingFormat: "text/csv",
        },
        {
          name: "93-School Primary Fee Report PDF (Traditional Chinese)",
          contentUrl: "/data/primary-fee-changes-tc.pdf",
          encodingFormat: "application/pdf",
        },
      ],
    }),
    enBreadcrumbJsonLd(PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "Datasets", path: "/en#datasets" },
      { name: "Primary Fee Changes", path: PATH },
    ]),
    enFaqJsonLd(PATH, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "Primary Fee Changes (2022–2027)" },
      ]}
      tcHref="/lists/primary-fee-changes"
      scHref="/cn/lists/primary-fee-changes"
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        Dataset · Checked 2026-12-16 · Sources: EDB Fee Certificates, DSS Annual Schedules &amp; CHSC PSP
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        Hong Kong DSS &amp; Private Primary School Tuition Fees (93 Schools, 5-Year Record)
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Tracks five academic years (2022/23 to 2026/27) of Primary 1 tuition across {fee.uniqueSchoolCount} independent and DSS primary schools ({fee.totalRows} programme schedules: {fee.uniqueDssCount} DSS schools and {fee.uniquePrivateCount} Private schools).
      </p>

      <EnAnswerCapsule
        title="2026/27 Tuition Benchmarks (P1 Annual Tuition Only)"
        bullets={[
          `DSS Primary (${fee.dss2026.verifiedRows} verified schools): median HK$${fee.dss2026.median.toLocaleString()} / year, spanning HK$${fee.dss2026.min.toLocaleString()} to HK$${fee.dss2026.max.toLocaleString()}.`,
          `Private Primary (${fee.private2026.verifiedRows} verified entries; ${fee.missing2026Count} pending/ungraded): median HK$${fee.private2026.median.toLocaleString()} / year, spanning HK$${fee.private2026.min.toLocaleString()} to HK$${fee.private2026.max.toLocaleString()}.`,
          `All comparisons measure Primary 1 same-grade tuition changes and anchor back to individual EDB Fee Certificates.`,
        ]}
      />

      <div className="my-6 flex flex-wrap gap-3 text-sm">
        <a
          href="/data/primary-fee-changes-tc.csv"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download Full 95-Row CSV
        </a>
        <a
          href="/data/primary-fee-changes-tc.pdf"
          className="rounded-lg border border-black/20 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/20"
        >
          Download Fee Report PDF
        </a>
        <Link
          href="/lists/primary-fee-changes"
          className="rounded-lg bg-[var(--p-fg)] px-4 py-2 font-medium text-[var(--p-bg)] no-underline"
        >
          Open All 95 Rows with Certificate Links (TC) →
        </Link>
      </div>

      <section className="mt-10">
        <h2 className="font-serif text-2xl font-bold">All {fee.dssSortedDesc.length} DSS Primary Schools (2022/23 vs 2026/27 P1 Tuition)</h2>
        <div className="mt-4 w-full min-w-0 max-w-full overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 dark:border-white/15">
                <th className="py-2 pr-3 font-semibold">School</th>
                <th className="py-2 pr-3 font-semibold">2022/23 P1</th>
                <th className="py-2 pr-3 font-semibold">2026/27 P1</th>
                <th className="py-2 font-semibold">4-Yr Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {fee.dssSortedDesc.map((r) => (
                <tr key={r.id + r.unitEn}>
                  <td className="py-2 pr-3">
                    <span className="font-medium">{r.englishName}</span>
                    {r.unitEn && <span className="ml-2 text-xs text-[var(--p-secondary)]">({r.unitEn})</span>}
                  </td>
                  <td className="py-2 pr-3 font-mono">
                    {r.fee2022 !== null ? `HK$${r.fee2022.toLocaleString()}` : "—"}
                  </td>
                  <td className="py-2 pr-3 font-mono">
                    {r.fee2026 !== null ? `HK$${r.fee2026.toLocaleString()}` : "—"}
                  </td>
                  <td className="py-2 font-mono">
                    {r.fourYearDelta !== null && r.fourYearPct !== null
                      ? `${r.fourYearDelta >= 0 ? "+" : ""}HK$${r.fourYearDelta.toLocaleString()} (${r.fourYearPct >= 0 ? "+" : ""}${r.fourYearPct}%)`
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">Highest-Tuition Private Primary Programmes (Top 12 Verified 2026/27)</h2>
        <div className="mt-4 w-full min-w-0 max-w-full overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 dark:border-white/15">
                <th className="py-2 pr-3 font-semibold">School / Section</th>
                <th className="py-2 pr-3 font-semibold">2022/23 P1</th>
                <th className="py-2 pr-3 font-semibold">2026/27 P1</th>
                <th className="py-2 font-semibold">4-Yr Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {topPrivate.map((r) => (
                <tr key={r.id + r.unitEn}>
                  <td className="py-2 pr-3">
                    <span className="font-medium">{r.englishName}</span>
                    {r.unitEn && <span className="ml-2 text-xs text-[var(--p-secondary)]">({r.unitEn})</span>}
                  </td>
                  <td className="py-2 pr-3 font-mono">
                    {r.fee2022 !== null ? `HK$${r.fee2022.toLocaleString()}` : "—"}
                  </td>
                  <td className="py-2 pr-3 font-mono">
                    {r.fee2026 !== null ? `HK$${r.fee2026.toLocaleString()}` : "—"}
                  </td>
                  <td className="py-2 font-mono">
                    {r.fourYearDelta !== null && r.fourYearPct !== null
                      ? `${r.fourYearDelta >= 0 ? "+" : ""}HK$${r.fourYearDelta.toLocaleString()} (${r.fourYearPct >= 0 ? "+" : ""}${r.fourYearPct}%)`
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[var(--p-secondary)]">
          Full list of all {fee.totalRows} DSS and Private entries (including 2023/24–2025/26 columns and direct certificate PDFs) is published in the{" "}
          <Link href="/lists/primary-fee-changes" className="underline">interactive Chinese table</Link> and{" "}
          <a href="/data/primary-fee-changes-tc.csv" className="underline">full CSV export</a>.
        </p>
      </section>

      <AdSlot placement="directory_mid" locale="en" />
      <EnFaqSection items={faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
    </EnglishShell>
  );
}

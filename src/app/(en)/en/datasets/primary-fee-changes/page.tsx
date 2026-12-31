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
    "Compare Hong Kong P1 tuition at 93 DSS and private schools. Of 95 fee records, 61 support a year-on-year comparison for 2025/26 and 2026/27. See fees and sources.",
  ogImage: "/data/primary-fee-changes-tc.png",
});

export default function EnPrimaryFeeDatasetPage() {
  const fee = getEnFeeDataset();
  const topPrivate = fee.rowsSortedByFeeDesc.filter((r) => r.kindEn === "Private").slice(0, 12);

  const faqs = [
    {
      question: "What was the median annual Primary 1 tuition in Hong Kong in 2026/27?",
      answer: `The median was HK$${fee.dss2026.median.toLocaleString()} for all ${fee.dss2026.verifiedRows} Direct Subsidy Scheme (DSS) schools and HK$${fee.private2026.median.toLocaleString()} for ${fee.private2026.verifiedRows} of ${fee.privateRows} private fee schedules. We excluded ${fee.missing2026Count} private records without a figure tied to that intake. Each section counts separately.`,
    },
    {
      question: "Why are there 95 rows for 93 schools in this fee dataset?",
      answer:
        "Kiangsu & Chekiang Primary School and Tsung Tsin Primary School and Kindergarten each have two sections. In 2026/27, Tsung Tsin charged HK$69,000 for Primary 1 in the English section and HK$99,000 in the international section. Check the section on the offer letter before comparing costs.",
    },
    {
      question: "Are capital levies, debentures, or bus fees included in these figures?",
      answer:
        "No. The figures cover annual tuition only, using the local student rate where fees differ. Ask the school about levies, debentures, uniforms, meals and transport. For a later intake, check the applicable fee certificate before paying.",
    },
  ];

  const schema = enJsonLdGraph([
    enDatasetJsonLd({
      path: PATH,
      name: "Five-Year Primary 1 Tuition Fee History Across 93 HK DSS & Private Primary Schools (2022/23–2026/27)",
      description:
        "The 2022/23–2026/27 series covers 95 fee schedules at 93 Hong Kong primary schools. Of 95 year-on-year comparisons for 2026/27, 61 are verified, 12 are indicative and 22 lack comparable fees.",
      dateModified: "2026-12-31",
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
        HK School Guide · Tuition records checked 16 December 2026
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        Hong Kong DSS &amp; Private Primary School Tuition Fees (93 Schools, 5-Year Record)
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        We tracked annual Primary 1 tuition from 2022/23 to 2026/27 at {fee.uniqueDssCount} Direct Subsidy Scheme (DSS) schools and {fee.uniquePrivateCount} private schools in Hong Kong. Two schools charge separate fees by section, giving {fee.totalRows} fee schedules across {fee.uniqueSchoolCount} schools.
      </p>

      <EnAnswerCapsule
        title="How much did Primary 1 cost in 2026/27?"
        bullets={[
          `Annual tuition at the ${fee.dss2026.verifiedRows} DSS schools ranged from HK$${fee.dss2026.min.toLocaleString()} to HK$${fee.dss2026.max.toLocaleString()}, with a median of HK$${fee.dss2026.median.toLocaleString()}.`,
          `For the ${fee.private2026.verifiedRows} of ${fee.privateRows} private fee schedules with a confirmed 2026/27 amount, annual tuition ranged from HK$${fee.private2026.min.toLocaleString()} to HK$${fee.private2026.max.toLocaleString()}. The median was HK$${fee.private2026.median.toLocaleString()}.`,
          `Compared with the 2025/26 P1 intake, 12 of 21 DSS schools raised fees and nine kept them unchanged. Of 40 comparable private fee schedules, 31 rose and nine stayed the same.`,
        ]}
      />

      <section id="fee-comparison" className="mt-6 scroll-mt-24 space-y-3 text-base leading-7">
        <h2 className="font-serif text-2xl font-bold">Why only 61 year-on-year comparisons?</h2>
        <p>
          To measure an increase, we need the P1 fee for the same section in both 2025/26 and 2026/27.
          We could verify both amounts for all 21 DSS schools and 40 of the 74 private fee schedules.
          Of the remaining 34, 12 had indicative changes and 22 lacked comparable figures.
          The 31 increases among the 40 private schedules cannot tell us how often private schools raised fees across Hong Kong.
        </p>
        <p>
          We used Education Bureau (EDB) <a className="underline" href={fee.dssSchedule}>annual DSS schedules</a>,
          fee certificates and school notices. A Primary School Profile can still show an earlier fee.
          For example, the <a className="underline" href="https://www.dbspd.edu.hk/node/416">notice from Diocesan Boys’ School Primary Division</a> lists
          HK$58,190 in 2025/26 and HK$60,630 in 2026/27. That adds HK$2,440 a year, or 4.19%.
          Select a school name below to read its fee certificate.
        </p>
      </section>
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
          Check each fee and its sources (Traditional Chinese) →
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
                    <a href={r.certificateUrl} className="font-medium underline underline-offset-4" aria-label={`${r.englishName} ${r.unitEn} fee certificate`}>{r.englishName}</a>
                    {r.unitEn && <span className="ml-2 text-xs text-[var(--p-secondary)]">({r.unitEn})</span>}
                  </td>
                  <td className="py-2 pr-3 font-mono">
                    {r.fee2022 !== null ? `HK$${r.fee2022.toLocaleString()}${r.reference2022 ? " (reference)" : ""}` : "—"}
                  </td>
                  <td className="py-2 pr-3 font-mono">
                    {r.fee2026 !== null ? `HK$${r.fee2026.toLocaleString()}` : "—"}
                  </td>
                  <td className="py-2 font-mono">
                    {r.fourYearDelta !== null && r.fourYearPct !== null
                      ? `${r.fourYearDelta >= 0 ? "+" : ""}HK$${r.fourYearDelta.toLocaleString()} (${r.fourYearPct >= 0 ? "+" : ""}${r.fourYearPct.toFixed(2)}%)${r.referenceChange ? " (reference)" : ""}`
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">The 12 highest private P1 fees among the {fee.private2026.verifiedRows} confirmed 2026/27 records</h2>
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
                    <a href={r.certificateUrl} className="font-medium underline underline-offset-4" aria-label={`${r.englishName} ${r.unitEn} fee certificate`}>{r.englishName}</a>
                    {r.unitEn && <span className="ml-2 text-xs text-[var(--p-secondary)]">({r.unitEn})</span>}
                  </td>
                  <td className="py-2 pr-3 font-mono">
                    {r.fee2022 !== null ? `HK$${r.fee2022.toLocaleString()}${r.reference2022 ? " (reference)" : ""}` : "—"}
                  </td>
                  <td className="py-2 pr-3 font-mono">
                    {r.fee2026 !== null ? `HK$${r.fee2026.toLocaleString()}` : "—"}
                  </td>
                  <td className="py-2 font-mono">
                    {r.fourYearDelta !== null && r.fourYearPct !== null
                      ? `${r.fourYearDelta >= 0 ? "+" : ""}HK$${r.fourYearDelta.toLocaleString()} (${r.fourYearPct >= 0 ? "+" : ""}${r.fourYearPct.toFixed(2)}%)${r.referenceChange ? " (reference)" : ""}`
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[var(--p-secondary)]">
          A dash means the fee or change could not be verified. A reference fee comes from a published profile or archived quotation. Find all {fee.totalRows} records and links to the underlying documents in the{" "}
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

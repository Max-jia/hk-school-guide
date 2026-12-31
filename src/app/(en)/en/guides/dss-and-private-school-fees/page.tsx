import Link from "next/link";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import {
  enArticleJsonLd,
  enBreadcrumbJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
  getEnOverviewStats,
  getEnSecondaryDataset,
} from "@/lib/en-data";
import { serializeJsonLd } from "@/lib/structured-data";

const PATH = "/en/guides/dss-and-private-school-fees";

export const metadata = enPageMetadata({
  path: PATH,
  title: "Hong Kong DSS vs Private vs Aided School Fees & Pathways Guide",
  description:
    "How Government, Aided, Direct Subsidy Scheme (DSS), and Private schools differ in Hong Kong admissions rules and verified 2026/27 tuition medians.",
  type: "article",
});

export default function EnDssFeesGuidePage() {
  const stats = getEnOverviewStats();
  const sec = getEnSecondaryDataset();

  const faqs = [
    {
      question: "What is the difference between DSS and Private schools in Hong Kong?",
      answer: `DSS schools receive government subsidies. Private schools generally rely on fees. In 2026/27, median annual Primary 1 tuition was HK$${stats.primaryFees.dssMedian2026.toLocaleString()} across ${stats.primaryFees.dssRecords} DSS schools and HK$${stats.primaryFees.privateMedian2026.toLocaleString()} across ${stats.primaryFees.privateRecords} of ${stats.primaryFees.privateRows} private fee schedules with a confirmed amount. Check the fee for your child's section before accepting an offer.`,
    },
    {
      question: "Are all Hong Kong districts served by DSS secondary schools?",
      answer: `No. Our 439-school audit shows ${stats.secondary.kinds.dss} DSS secondary schools across 15 districts, while three New Territories districts—${sec.summary.zeroDssDistrictsEn.join(", ")}—have 0 DSS secondary schools (though residents can still apply cross-district to DSS schools elsewhere).`,
    },
    {
      question: "Do Aided and Government schools charge annual tuition in Hong Kong?",
      answer:
        "No. Government and Aided primary and secondary schools provide free local curriculum education in Hong Kong without base annual tuition (schools may still collect approved miscellaneous, PTA, or air-conditioning charges under EDB guidelines).",
    },
    {
      question: "Can a family hold a DSS offer while waiting for Central Allocation results?",
      answer:
        "No. Accepting an official DSS S1 or P1 place requires signing the EDB undertaking / surrendering participation in Central Allocation so seats remain fair across the territory.",
    },
  ];

  const schema = enJsonLdGraph([
    enArticleJsonLd({
      path: PATH,
      headline: "DSS, Private, Aided & Government Schools in Hong Kong: Rules and Verified Tuition Medians",
      description:
        "Practical breakdown of Hong Kong school funding types, 2026/27 DSS vs Private P1 fee medians, and cross-net admissions strategy.",
      datePublished: "2026-12-18",
      dateModified: "2026-12-18",
    }),
    enBreadcrumbJsonLd(PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "Guides", path: "/en#guides" },
      { name: "DSS & Private School Fees", path: PATH },
    ]),
    enFaqJsonLd(PATH, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "Guides", href: "/en#guides" },
        { name: "DSS & Private School Fees" },
      ]}
      tcHref="/lists/primary-fee-changes"
      scHref="/cn/lists/primary-fee-changes"
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        System Guide · Updated 2026-12-18 · Sources: EDB DSS Schedules &amp; Fee Certificates
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        DSS &amp; Private School Pathways and Verified Tuition Tiers
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        For families without prior school-net points or wishing to select curriculum pathways (HKDSE, IB, or A-Level) directly, Direct Subsidy Scheme (DSS) and Private schools run independent admissions outside POA and SSPA nets.
      </p>

      <EnAnswerCapsule
        title="2026/27 Verified Tuition &amp; Supply Snapshot"
        bullets={[
          `Government & Aided (${stats.p1Allocation.poaRosterSchools} POA primary schools; ${stats.secondary.kinds.gov + stats.secondary.kinds.aided} secondary schools): HK$0 annual tuition; allocated strictly via POA and SSPA rules.`,
          `Across ${stats.primaryFees.dssRecords} DSS primary schools, median annual P1 tuition was HK$${stats.primaryFees.dssMedian2026.toLocaleString()}. The secondary school study covers ${stats.secondary.kinds.dss} DSS schools. Ask each school whether your family qualifies for fee remission.`,
          `The median was HK$${stats.primaryFees.privateMedian2026.toLocaleString()} for the ${stats.primaryFees.privateRecords} of ${stats.primaryFees.privateRows} private fee schedules with confirmed 2026/27 P1 tuition. Two schools list separate sections.`,
        ]}
      />

      <div className="mt-8 w-full min-w-0 max-w-full overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-black/15 dark:border-white/15">
              <th className="py-2.5 pr-3 font-semibold">Funding Category</th>
              <th className="py-2.5 pr-3 font-semibold">Annual Tuition</th>
              <th className="py-2.5 pr-3 font-semibold">District Net Rule</th>
              <th className="py-2.5 font-semibold">Admission Mechanism</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10 dark:divide-white/10">
            <tr>
              <td className="py-2.5 pr-3 font-medium">Government / Aided</td>
              <td className="py-2.5 pr-3">HK$0</td>
              <td className="py-2.5 pr-3">Subject to POA/SSPA nets</td>
              <td className="py-2.5">Discretionary + Computerized Central Allocation</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-medium">Direct Subsidy Scheme (DSS)</td>
              <td className="py-2.5 pr-3">HK${stats.primaryFees.dssMedian2026.toLocaleString()} P1 median ({stats.primaryFees.dssRecords} schools)</td>
              <td className="py-2.5 pr-3">Hong Kong-wide (no home net limit)</td>
              <td className="py-2.5">School-based interviews; surrender Central Allocation if accepted</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-medium">Private / Independent</td>
              <td className="py-2.5 pr-3">HK${stats.primaryFees.privateMedian2026.toLocaleString()} P1 median ({stats.primaryFees.privateRecords} of {stats.primaryFees.privateRows} schedules)</td>
              <td className="py-2.5 pr-3">Hong Kong-wide (no home net limit)</td>
              <td className="py-2.5">School-based interviews; independent enrolment schedules</td>
            </tr>
          </tbody>
        </table>
      </div>

      <section className="mt-8 space-y-3 text-base leading-7 text-[var(--p-secondary)]">
        <h2 className="font-serif text-2xl font-bold text-[var(--p-fg)]">Inspect Official Fee Tables &amp; 15-Year Cost Totals</h2>
        <p>
          Explore five years of Primary 1 tuition changes across {stats.primaryFees.uniqueSchoolCount} DSS and Private primary schools in our{" "}
          <Link href="/en/datasets/primary-fee-changes" className="underline">Primary Fee Changes Dataset</Link>, or project cumulative K1–S6 tuition across 716 kindergartens, 93 primary schools, and 56 DSS secondary schools in our{" "}
          <Link href="/tools/hk-education-cost-calculator" className="underline">15-Year Education Cost Calculator</Link>.
        </p>
      </section>

      <EnFaqSection items={faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
    </EnglishShell>
  );
}

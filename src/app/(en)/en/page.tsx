import Link from "next/link";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import {
  EN_DISTRICTS,
  DISTRICT_NET_MAP,
  enBreadcrumbJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
  getEnOverviewStats,
} from "@/lib/en-data";
import { SITE_URL } from "@/lib/seo";
import { WEBSITE_ID, serializeJsonLd } from "@/lib/structured-data";

export const metadata = enPageMetadata({
  path: "/en",
  title: "Hong Kong School Admissions, Open Datasets & 18 Districts Guide",
  description:
    "Verified English open-data hub for Hong Kong families: 439 secondary EMI & DSE records, 708 kindergarten site records, 93 DSS/private primary fee histories, and all 36 POA school nets.",
  languages: {
    "zh-Hant-HK": "/",
    "zh-Hans": "/cn",
    en: "/en",
    "x-default": "/",
  },
});

export default function EnHomePage() {
  const stats = getEnOverviewStats();
  const path = "/en";
  const faqs = [
    {
      question: "Does Hong Kong's Education Bureau publish official Band 1 school rankings?",
      answer: `No. Neither the Education Bureau (EDB) nor the Committee on Home-School Co-operation (CHSC) publishes Band 1, Band 2, or Band 3 labels or primary school rankings. Instead of copying unverified league tables, hkschool.guide compiles primary records across ${stats.secondary.totalSchools} secondary schools (${stats.secondary.emiMath} using English for S1 mathematics) and ${stats.p1Allocation.poaRosterSchools} participating POA primary schools.`,
    },
    {
      question: "What languages and school types are covered in this English hub?",
      answer: `This English hub summarizes Hong Kong's official datasets across Government, Aided, Caput, Direct Subsidy Scheme (DSS), and Private schools, alongside district-level Primary One Admission (POA) school nets and all ${stats.p1Allocation.netsCount} Central Allocation nets. Full school-by-school interactive filters and ${stats.secondary.totalSchools}-school search tables are also available in Traditional and Simplified Chinese.`,
    },
    {
      question: "Can researchers or journalists reuse the CSV datasets on hkschool.guide?",
      answer:
        "Yes. All open CSV/PDF distributions are licensed under CC BY-NC 4.0 (Attribution-NonCommercial) provided citations preserve the exact school cohort, metric denominator, and primary official source URLs.",
    },
  ];

  const schema = enJsonLdGraph([
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}${path}#collection`,
      url: `${SITE_URL}${path}`,
      name: "HK School Guide English Open-Data & District Hub",
      description:
        "Verified Hong Kong school datasets, system guides (POA, SSPA, DSS fees), and 18 district school net overviews.",
      inLanguage: "en",
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${SITE_URL}${path}#breadcrumb` },
    },
    enBreadcrumbJsonLd(path, [{ name: "HK School Guide (EN)", path }]),
    enFaqJsonLd(path, faqs),
  ]);

  return (
    <EnglishShell breadcrumbs={[{ name: "English Hub" }]} tcHref="/" scHref="/cn">
      <p className="font-mono text-xs uppercase tracking-wider text-[var(--p-secondary)]">
        Official EDB / CHSC / LegCo Open Data · Last Reviewed 2026-12-18
      </p>
      <h1 className="mt-2 font-serif text-[clamp(30px,4.5vw,46px)] font-bold leading-[1.1] tracking-tight">
        Hong Kong School Admissions &amp; Verified Open Datasets
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Independent primary-source research for expat, returnee, and bilingual families navigating kindergartens, Primary One Admission (POA), and Secondary School Places Allocation (SSPA) in Hong Kong — without fabricated Band 1/2/3 league tables.
      </p>

      <EnAnswerCapsule
        title="At-a-Glance Verified Benchmarks (Hong Kong Education System)"
        bullets={[
          `Secondary EMI & Transparency (${stats.secondary.totalSchools} schools, ${stats.secondary.totalS1Classes.toLocaleString()} S1 classes): ${stats.secondary.emiMath} schools (${stats.secondary.emiMathPct}%) list maths in the English column of their 2027/28 junior secondary plans; ${stats.secondary.degreeEnrolled} schools (${stats.secondary.degreeEnrolledPct}%) disclose bachelor’s enrolment counts or percentages.`,
          `Kindergarten Contraction (${stats.kindergarten.firstYear.year}–${stats.kindergarten.latestYear.year}): K1 enrolment fell from ${stats.kindergarten.firstYear.k1Enrolment.toLocaleString()} to ${stats.kindergarten.latestYear.k1Enrolment.toLocaleString()}, with ${stats.kindergarten.totalClosuresFiveYr} closures in 5 years and ${stats.kindergarten.v26.k1YPct}% (${stats.kindergarten.v26.k1Y} of ${stats.kindergarten.v26.totalSchools} site records) reporting K1 vacancies on 3 November 2026.`,
          `Median annual P1 tuition in 2026/27 was HK$${stats.primaryFees.dssMedian2026.toLocaleString()} across ${stats.primaryFees.dssRecords} DSS schools and HK$${stats.primaryFees.privateMedian2026.toLocaleString()} across the ${stats.primaryFees.privateRecords} of ${stats.primaryFees.privateRows} private fee schedules with a confirmed amount for that intake.`,
          `Primary One Allocation (${stats.p1Allocation.netsCount} School Nets, 2025): ${stats.p1Allocation.totalAllocated2025.toLocaleString()} children were allocated places system-wide; in Central Allocation Part B (${stats.p1Allocation.partBTotal2025.toLocaleString()} children), ${stats.p1Allocation.partBTop3Pct2025}% received one of their top three choices.`,
        ]}
      />

      <section id="datasets" className="mt-10">
        <h2 className="font-serif text-2xl font-bold">1. Six Flagship Open-Data Studies (CC BY-NC 4.0)</h2>
        <p className="mt-1 text-sm text-[var(--p-secondary)]">
          Every dataset includes structured Schema.org metadata, verified definitions, and direct CSV/PDF downloads.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <article className="rounded-xl border border-black/15 p-5 dark:border-white/15">
            <p className="font-mono text-xs text-[var(--p-secondary)]">SECONDARY · 439 SCHOOLS</p>
            <h3 className="mt-1 font-serif text-xl font-bold">
              <Link href="/en/datasets/secondary-emi-dse-2026" className="underline underline-offset-4">
                Secondary EMI &amp; DSE Disclosure Transparency
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--p-secondary)]">
              District-by-district breakdown of 1,733 S1 classes, 56 DSS schools, 2027/28 plans listing maths under English ({stats.secondary.emiMathPct}%), and 7 distinct graduate-outcome reporting tiers.
            </p>
          </article>

          <article className="rounded-xl border border-black/15 p-5 dark:border-white/15">
            <p className="font-mono text-xs text-[var(--p-secondary)]">KINDERGARTEN · 708 SITE RECORDS</p>
            <h3 className="mt-1 font-serif text-xl font-bold">
              <Link href="/en/datasets/kg-closures-vacancies" className="underline underline-offset-4">
                Kindergarten Closures &amp; 18-District K1 Vacancies
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--p-secondary)]">
              Ten-year EDB enrolment trajectory (2015–2025), 5-year closures (110 schools), and November 2026 K1–K3 vacancy rates across 708 site records.
            </p>
          </article>

          <article className="rounded-xl border border-black/15 p-5 dark:border-white/15">
            <p className="font-mono text-xs text-[var(--p-secondary)]">PRIMARY FEES · 93 SCHOOLS</p>
            <h3 className="mt-1 font-serif text-xl font-bold">
              <Link href="/en/datasets/primary-fee-changes" className="underline underline-offset-4">
                5-Year DSS &amp; Private Primary Tuition Changes
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--p-secondary)]">
              Check 95 fee schedules from 2022/23 to 2026/27. For 61 of them, both 2025/26 and 2026/27 P1 fees could be verified.
            </p>
          </article>

          <article className="rounded-xl border border-black/15 p-5 dark:border-white/15">
            <p className="font-mono text-xs text-[var(--p-secondary)]">POA NETS · 36 SCHOOL NETS</p>
            <h3 className="mt-1 font-serif text-xl font-bold">
              <Link href="/en/datasets/p1-allocation-2025" className="underline underline-offset-4">
                Primary One Central Allocation Part B (2024–2025)
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--p-secondary)]">
              Official EDB Annual Report Appendix V(a) choice-band shares across all 36 home school nets, separating Top-3, 4th–10th, and beyond-10th allocations.
            </p>
          </article>

          <article className="rounded-xl border border-black/15 p-5 dark:border-white/15">
            <p className="font-mono text-xs text-[var(--p-secondary)]">INTERNATIONAL SCHOOLS · 52 SCHOOLS · 143 SCHEDULES</p>
            <h3 className="mt-1 font-serif text-xl font-bold">
              <Link href="/en/datasets/international-school-fees-2026" className="underline underline-offset-4">
                2026/27 Hong Kong International School Fees, Levies &amp; Curricula
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--p-secondary)]">
              Verified annual tuition across ESF, independent international, and PIS campuses (CIS, HKIS, GSIS, CDNIS, Harrow, Kellett, SISHK, Malvern, AISHK, YCIS &amp; more) with IBDP / A-Level / AP pathways, capital levy notes, and direct EDB Fee Certificate PDFs.{" "}
              <Link href="/en/international-schools" className="font-semibold text-[var(--p-fg)] underline underline-offset-4">
                Browse 52 individual school profiles →
              </Link>
            </p>
          </article>

          <article className="rounded-xl border border-black/15 p-5 dark:border-white/15">
            <p className="font-mono text-xs text-[var(--p-secondary)]">JUPAS 2026 · 8 UGC UNIVERSITIES · 337 PROGRAMMES</p>
            <h3 className="mt-1 font-serif text-xl font-bold">
              <Link href="/en/jupas-scores" className="underline underline-offset-4">
                2026 Hong Kong JUPAS Admission Scores (All 8 UGC Universities)
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--p-secondary)]">
              Official Main Round admission scores across HKU, CUHK, HKUST, PolyU, CityUHK, HKBU, Lingnan, and EdUHK extracted directly from university PDFs — with scale warnings, weightings, CSV download, and the{" "}
              <Link href="/en/tools/dse-jupas-calculator" className="font-semibold text-[var(--p-fg)] underline underline-offset-4">
                2027 HKDSE Score Calculator →
              </Link>
            </p>
          </article>
        </div>
      </section>

      <section id="guides" className="mt-12 border-t border-black/10 pt-8 dark:border-white/10">
        <h2 className="font-serif text-2xl font-bold">2. System Guides for Families Moving to Hong Kong</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-xl border border-black/15 p-4 dark:border-white/15">
            <h3 className="font-serif text-lg font-bold">
              <Link href="/en/guides/primary-one-admission" className="underline underline-offset-4">
                Primary One Admission (POA) Explained
              </Link>
            </h3>
            <p className="mt-2 text-sm text-[var(--p-secondary)]">
              How Discretionary Places (points system), Central Allocation Part A (10%), and Part B Home Net (90%) actually work.
            </p>
          </article>
          <article className="rounded-xl border border-black/15 p-4 dark:border-white/15">
            <h3 className="font-serif text-lg font-bold">
              <Link href="/en/guides/secondary-school-places-allocation" className="underline underline-offset-4">
                SSPA &amp; Verifying EMI Secondary Schools
              </Link>
            </h3>
            <p className="mt-2 text-sm text-[var(--p-secondary)]">
              Why primary school location dictates your S1 net, and how to read official EMI subjects instead of unofficial Band rumours.
            </p>
          </article>
          <article className="rounded-xl border border-black/15 p-4 dark:border-white/15">
            <h3 className="font-serif text-lg font-bold">
              <Link href="/en/guides/dss-and-private-school-fees" className="underline underline-offset-4">
                DSS &amp; Private School Pathways &amp; Fees
              </Link>
            </h3>
            <p className="mt-2 text-sm text-[var(--p-secondary)]">
              Comparing Government, Aided, DSS, and Private fee tiers and how applying outside the central net affects POA/SSPA choices.
            </p>
          </article>
          <article className="rounded-xl border border-black/15 p-4 dark:border-white/15">
            <h3 className="font-serif text-lg font-bold">
              <Link href="/en/guides/international-schools-hong-kong" className="underline underline-offset-4">
                International Schools: Fees, Debentures &amp; IB vs A-Level
              </Link>
            </h3>
            <p className="mt-2 text-sm text-[var(--p-secondary)]">
              Worked Year-1 cash-flow budgets, annual-vs-lump-sum levy break-even math, and senior curriculum trade-offs.
            </p>
          </article>
        </div>
      </section>

      <section id="districts" className="mt-12 border-t border-black/10 pt-8 dark:border-white/10">
        <h2 className="font-serif text-2xl font-bold">3. Explore All 18 Hong Kong Districts</h2>
        <p className="mt-1 text-sm text-[var(--p-secondary)]">
          Each district guide lists official POA school net codes, SSPA net code, secondary EMI shares, kindergarten K1 vacancies, and every Government/Aided POA primary school with its official English name.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EN_DISTRICTS.map((d) => {
            const net = DISTRICT_NET_MAP[d.slug];
            return (
              <Link
                key={d.slug}
                href={`/en/districts/${d.slug}`}
                className="flex items-center justify-between rounded-lg border border-black/15 px-4 py-3 no-underline hover:bg-black/[0.03] dark:border-white/15"
              >
                <span>
                  <span className="block font-semibold text-[var(--p-fg)]">{d.en}</span>
                  <span className="block font-mono text-xs text-[var(--p-secondary)]">
                    POA Net {net?.p1Nets.join(", ")} · SSPA {net?.s1Net}
                  </span>
                </span>
                <span className="font-mono text-xs text-[var(--p-secondary)]">View →</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-12 rounded-xl border border-black/10 p-5 text-sm leading-6 text-[var(--p-secondary)] dark:border-white/10">
        <h2 className="font-serif text-lg font-bold text-[var(--p-fg)]">Interactive Tools &amp; Calculators</h2>
        <p className="mt-2">
          Try our English{" "}
          <Link href="/en/tools/dse-jupas-calculator" className="font-semibold text-[var(--p-fg)] underline underline-offset-4">2027 HKDSE &amp; JUPAS Score Calculator (8 UGC Universities)</Link>{" "}
          or browse{" "}
          <Link href="/en/international-schools" className="font-semibold text-[var(--p-fg)] underline underline-offset-4">52 International School Fee Profiles</Link>.
          {" "}Need street-level boundary polygons, S1 Discretionary interview clash checks, or a 15-year K1–S6 tuition calculator? Launch our interactive Chinese-interface tools (all backed by official EDB data):{" "}
          <Link href="/tools/school-net-map" className="underline">36 School Net Map</Link>{" · "}
          <Link href="/tools/s1-discretionary-matcher" className="underline">S1 Discretionary Matcher</Link>{" · "}
          <Link href="/tools/primary-to-secondary-pathways" className="underline">Through-train &amp; Feeder Pathways</Link>{" · "}
          <Link href="/tools/hk-education-cost-calculator" className="underline">K1–S6 Cost Calculator</Link>.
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

import Link from "next/link";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import {
  enArticleJsonLd,
  enBreadcrumbJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
  getEnOverviewStats,
} from "@/lib/en-data";
import { serializeJsonLd } from "@/lib/structured-data";

const PATH = "/en/guides/primary-one-admission";

export const metadata = enPageMetadata({
  path: PATH,
  title: "Hong Kong Primary One Admission (POA) Guide for Families",
  description:
    "How Hong Kong Primary One Admission works for expat, returnee and local families: Discretionary Places points, Central Allocation Part A vs Part B school nets, and 2025 EDB benchmarks.",
  type: "article",
});

export default function EnPoaGuidePage() {
  const stats = getEnOverviewStats();

  const faqs = [
    {
      question: "Can my child apply to a Government or Aided primary school outside our residential district?",
      answer:
        "Yes, in two places: during Stage 1 (Discretionary Places), you may apply to any single Government or Aided school anywhere in Hong Kong regardless of your home address. During Stage 2 (Central Allocation), Part A covers roughly 10% of central places and allows up to 3 choices across any school net, whereas Part B (around 90% of central places) is strictly tied to your home residential school net.",
    },
    {
      question: "Are interviews conducted for Government and Aided Primary One admission?",
      answer:
        "No. Both Stage 1 Discretionary Places and Stage 2 Central Allocation under the Education Bureau POA system prohibit interviews or written entrance exams. Discretionary places rely solely on mandatory sibling/parent priorities and the EDB points system, while surplus discretionary seats and Central Allocation rely on computerised random numbers.",
    },
    {
      question: "Do all Hong Kong primary schools participate in the POA system?",
      answer: `No. Our POA net roster covers ${stats.p1Allocation.poaRosterSchools} participating Government and Aided primary schools across ${stats.p1Allocation.netsCount} school nets. Direct Subsidy Scheme (DSS), Private, ESF, and international primary schools admit students independently outside the POA central net.`,
    },
    {
      question: "What happens if my child accepts a DSS primary school offer after entering POA?",
      answer:
        "Under EDB rules, once a child accepts a firm place offered by a DSS primary school through the EDB deadline, they are removed from the Central Allocation pool so duplicate public places are avoided. Private primary schools may set separate deposit rules, so always verify withdrawal clauses.",
    },
  ];

  const schema = enJsonLdGraph([
    enArticleJsonLd({
      path: PATH,
      headline: "Hong Kong Primary One Admission (POA): Official Rules, School Nets & 2025 Benchmarks",
      description:
        "Step-by-step reference on Hong Kong POA Stage 1 Discretionary Places, Stage 2 Central Allocation Part A/Part B, and verified 2025 net outcomes.",
      datePublished: "2026-12-18",
      dateModified: "2026-12-18",
    }),
    enBreadcrumbJsonLd(PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "Guides", path: "/en#guides" },
      { name: "Primary One Admission", path: PATH },
    ]),
    enFaqJsonLd(PATH, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "Guides", href: "/en#guides" },
        { name: "Primary One Admission (POA)" },
      ]}
      tcHref="/blog/hk-p1-admission-guide-2027"
      scHref="/cn/blog/hk-p1-admission-guide-2027"
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        System Guide · Updated 2026-12-18 · Sources: EDB POA System &amp; Annual Report 2025
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        Hong Kong Primary One Admission (POA) Explained
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Every Hong Kong-resident child entering Government or Aided primary schools follows the Education Bureau&apos;s two-stage Primary One Admission (POA) system across {stats.p1Allocation.netsCount} geographical school nets ({stats.p1Allocation.poaRosterSchools} participating schools).
      </p>

      <EnAnswerCapsule
        title="How POA Allocates Places (Executive Summary)"
        bullets={[
          `Stage 1 — Discretionary Places (~50% of each school's P1 quota): You may apply to ONLY ONE Government or Aided school anywhere in Hong Kong. Mandatory sibling/staff links are admitted first; remaining discretionary seats use the statutory points system and random ballot when tied.`,
          `Stage 2 — Central Allocation (~50% of quota, split 10% Part A / 90% Part B): Part A allows up to 3 cross-net choices; Part B allocates seats strictly within the school net matching your residential address.`,
          `2025 Reality Check: ${stats.p1Allocation.totalAllocated2025.toLocaleString()} children received POA placements overall; among ${stats.p1Allocation.partBTotal2025.toLocaleString()} home-net Part B placements, ${stats.p1Allocation.partBTop3Pct2025}% secured one of their first three choices.`,
        ]}
      />

      <article className="mt-8 space-y-6 text-base leading-7">
        <section>
          <h2 className="font-serif text-2xl font-bold">1. Choosing Between POA Nets and Direct Applications</h2>
          <p className="mt-2 text-[var(--p-secondary)]">
            Your residential lease or deed determines your Central Allocation Part B school net. Famous nets such as Net 11 (Central &amp; Western), Net 12 (Wan Chai), Net 34 &amp; Net 41 (Kowloon City), and Net 91 (Sha Tin) sit inside dense residential zones where street boundaries matter. Before signing a tenancy, verify the exact building coordinates on our{" "}
            <Link href="/tools/school-net-map" className="underline">36 School Net Map</Link> or browse any{" "}
            <Link href="/en#districts" className="underline">18-District English Guide</Link>.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-bold">2. Reading Historical Net Data Without Misuse</h2>
          <p className="mt-2 text-[var(--p-secondary)]">
            Parents often mistake a school net&apos;s Top-3 placement percentage for an individual school&apos;s acceptance rate. Official EDB Appendix V(a) tables report residential net satisfaction across all schools in that net combined. Inspect all 36 nets side by side in our{" "}
            <Link href="/en/datasets/p1-allocation-2025" className="underline">POA Part B 2024–2025 Dataset</Link>.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-bold">3. Parallel Options: DSS &amp; Private Primary Schools</h2>
          <p className="mt-2 text-[var(--p-secondary)]">
            Unlike Government and Aided schools, Hong Kong&apos;s {stats.primaryFees.uniqueSchoolCount} DSS and Private primary schools conduct their own interviews and hold admissions outside the central POA computer ballot. Compare annual P1 tuition costs in the{" "}
            <Link href="/en/guides/dss-and-private-school-fees" className="underline">DSS &amp; Private Tuition Guide</Link>.
          </p>
        </section>
      </article>

      <EnFaqSection items={faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
    </EnglishShell>
  );
}

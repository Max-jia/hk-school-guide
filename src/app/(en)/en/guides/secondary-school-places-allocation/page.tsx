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

const PATH = "/en/guides/secondary-school-places-allocation";

export const metadata = enPageMetadata({
  path: PATH,
  title: "Hong Kong Secondary School Places Allocation (SSPA) & EMI Verification Guide",
  description:
    "Understand Hong Kong SSPA Discretionary Places vs Central Allocation, why EDB publishes no Band 1 labels, and how to audit EMI schools across 439 secondary profiles.",
  type: "article",
});

export default function EnSspaGuidePage() {
  const stats = getEnOverviewStats();

  const faqs = [
    {
      question: "How is a student's Secondary School Net determined?",
      answer:
        "Unlike Primary One Admission (which uses home residential address), SSPA Central Allocation Part B generally follows the district net of the primary school the student attends in Primary 6 (unless an approved cross-net transfer is granted).",
    },
    {
      question: "Does the Education Bureau publish which schools are Band 1, Band 2, or Band 3?",
      answer:
        "No. Student Banding (Band 1, Band 2, Band 3) in Hong Kong classifies participating Primary 6 students internally by scaled internal assessment scores for SSPA allocation—not schools themselves. EDB does not publish school Band labels or league rankings.",
    },
    {
      question: "How can I verify whether a Hong Kong secondary school is truly English-medium (EMI)?",
      answer: `Always inspect the Secondary School Profiles (SSP) subject-by-subject language list rather than relying on informal labels. Out of ${stats.secondary.totalSchools} schools audited in our 2025/26 dataset, ${stats.secondary.emiMath} (${stats.secondary.emiMathPct}%) teach S1 mathematics fully in English across all classes, while ${stats.secondary.mixMath} (${stats.secondary.mixMathPct}%) teach mathematics in English only for selected streams/groups.`,
    },
    {
      question: "How many schools can a family apply to during S1 Discretionary Places?",
      answer:
        "During Stage 1 (Discretionary Places), a student may apply to a maximum of two participating secondary schools anywhere in Hong Kong (regardless of district net). Unsuccessful or non-participating applicants proceed to Central Allocation.",
    },
  ];

  const schema = enJsonLdGraph([
    enArticleJsonLd({
      path: PATH,
      headline: "Hong Kong SSPA & How to Verify English-Medium (EMI) Secondary Schools",
      description:
        "Primary-source guide to Secondary One Discretionary Places, SSPA school nets, official EMI classification, and avoiding misleading graduate disclosure denominators.",
      datePublished: "2026-12-18",
      dateModified: "2026-12-18",
    }),
    enBreadcrumbJsonLd(PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "Guides", path: "/en#guides" },
      { name: "Secondary School Places Allocation", path: PATH },
    ]),
    enFaqJsonLd(PATH, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "Guides", href: "/en#guides" },
        { name: "Secondary Allocation (SSPA)" },
      ]}
      tcHref="/blog/secondary-discretionary-guide"
      scHref="/cn/blog/secondary-discretionary-guide"
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        System Guide · Updated 2026-12-18 · Sources: EDB SSPA &amp; CHSC SSP 2025/26
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        Hong Kong Secondary Allocation (SSPA) &amp; Verifying EMI Schools
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Transitioning from Primary 6 into Secondary 1 involves Direct Subsidy Scheme (DSS) independent applications, two cross-net Discretionary Place applications, and Central Allocation across 18 secondary school nets ({stats.secondary.totalSchools} schools, {stats.secondary.totalS1Classes.toLocaleString()} S1 classes audited).
      </p>

      <EnAnswerCapsule
        title="SSPA &amp; Official EMI Verification Rules"
        bullets={[
          `Student Banding ≠ Official School Ranking: EDB never labels secondary schools as Band 1, Band 2, or Band 3. Use subject-level language of instruction and primary annual report data instead.`,
          `Verify Math & Core Subjects: Out of ${stats.secondary.totalSchools} secondary schools audited in 2025/26, ${stats.secondary.emiMath} (${stats.secondary.emiMathPct}%) teach S1 mathematics fully in English and ${stats.secondary.mixMath} (${stats.secondary.mixMathPct}%) offer English mathematics by class/group.`,
          `Inspect Outcome Denominators: Only ${stats.secondary.degreeEnrolled} schools (${stats.secondary.degreeEnrolledPct}%) disclose verified bachelor's degree enrolment rates; never equate university offers (${stats.secondary.offerOrIntent} schools) with actual degree enrolment.`,
        ]}
      />

      <article className="mt-8 space-y-6 text-base leading-7">
        <section>
          <h2 className="font-serif text-2xl font-bold">1. Two Stages After Primary 5 &amp; Primary 6 Internal Assessments</h2>
          <p className="mt-2 text-[var(--p-secondary)]">
            Participating Primary 6 students receive scaled internal assessment ranks combined with the Pre-Secondary One Hong Kong Attainment Test (Pre-S1 HKAT) school adjustment. Families may submit up to two Discretionary Place applications anywhere in Hong Kong (often conducting interviews on overlapping March dates—check our{" "}
            <Link href="/tools/s1-discretionary-matcher" className="underline">S1 Discretionary Matcher</Link>), before entering Central Allocation Part A (10%, cross-net) and Part B (90%, primary-school net).
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-bold">2. Through-Train, Direct Feeder &amp; Nominated Primary Schools</h2>
          <p className="mt-2 text-[var(--p-secondary)]">
            Primary schools linked to a secondary school under Through-train (一條龍), Direct Feeder (直屬), or Nominated (聯繫) arrangements reserve defined proportions of S1 central places for eligible students. Explore all 135 linked primary schools and 209 corresponding secondary records via our{" "}
            <Link href="/tools/primary-to-secondary-pathways" className="underline">Primary-to-Secondary Pathways tool</Link>.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-bold">3. District-by-District EMI Audit</h2>
          <p className="mt-2 text-[var(--p-secondary)]">
            English-medium secondary seat density varies sharply across Hong Kong&apos;s 18 districts. Compare full EMI mathematics counts and degree-enrolment disclosure rates across all districts in our{" "}
            <Link href="/en/datasets/secondary-emi-dse-2026" className="underline">439-School Secondary EMI &amp; DSE Dataset</Link>.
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

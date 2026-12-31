import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import AdSlot from "@/components/ads/AdSlot";
import {
  EN_DISTRICTS,
  enBreadcrumbJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
  getEnDistrictDetail,
} from "@/lib/en-data";
import { SITE_URL } from "@/lib/seo";
import { WEBSITE_ID, serializeJsonLd } from "@/lib/structured-data";
import { buildOgImageUrl } from "@/lib/og-image";

export function generateStaticParams() {
  return EN_DISTRICTS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = getEnDistrictDetail(slug);
  if (!detail) return {};
  const { district, nets, sec, primarySchools } = detail;
  const emiPart = sec ? `, ${sec.emiMath}/${sec.total} listing maths under English (2027/28 plans) secondary schools` : "";
  const ogImage = buildOgImageUrl({
    title: `${district.en} Schools Guide`,
    badge: `POA Net ${nets.p1Nets.join("/")} · SSPA ${nets.s1Net}`,
    sub: sec
      ? `${primarySchools.length} POA Primary · ${sec.emiMath}/${sec.total} Maths under English (2027/28 plans) Secondary`
      : `${primarySchools.length} Government & Aided Primary Schools`,
    meta: "Official EDB & CHSC Data · Zero Band Labels",
    locale: "en",
  });
  return enPageMetadata({
    path: `/en/districts/${slug}`,
    title: `${district.en} Hong Kong Schools Guide: POA Nets ${nets.p1Nets.join("/")} & EMI Secondary`,
    description: `${district.en} (${district.zh}) school overview: POA Net ${nets.p1Nets.join(", ")} (${primarySchools.length} Government/Aided primary schools), SSPA Net ${nets.s1Net}${emiPart}, and kindergarten K1 vacancies.`,
    ogImage,
  });
}

export default async function EnDistrictPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = getEnDistrictDetail(slug);
  if (!detail) notFound();

  const { district, nets, sec, kg, districtNetResults, primarySchools } = detail;
  const path = `/en/districts/${district.slug}`;

  const faqs = [
    {
      question: `Are there official Band 1 school rankings in ${district.en}?`,
      answer: `No. Hong Kong's Education Bureau (EDB) does not assign Band 1, Band 2, or Band 3 labels to schools or publish primary school league tables. In ${district.en}, ${sec ? `${sec.emiMath} of ${sec.total} secondary schools (${sec.emiMathPct}%) list maths in the English column of their 2027/28 junior secondary plans and ${sec.degreeEnrolled} (${sec.degreeEnrolledPct}%) publish bachelor’s enrolment counts or percentages` : "official secondary EMI and annual report disclosures provide the primary verification baseline"}.`,
    },
    {
      question: `Which Primary One (POA) school nets cover ${district.en}?`,
      answer: `${district.en} covers POA School Net ${nets.p1Nets.join(", ")} (${primarySchools.length} Government/Aided primary schools listed in EDB's 2027/28 discretionary places roster), while secondary central allocation uses Secondary Net ${nets.s1Net}. Always check exact building boundaries on the official net map when living near district borders.`,
    },
    {
      question: `How many site records listed K1 vacancies in ${district.en} for 2026/27?`,
      answer: kg
        ? `On 3 November 2026, ${kg.vacancy2026_27.k1Y} of ${kg.vacancy2026_27.total} site records (${kg.vacancy2026_27.k1YPct}%) in ${district.en} reported K1 vacancies, while ${kg.closures.fiveYearTotal} kindergartens closed across 2020/21–2024/25.`
        : `Scheme kindergarten vacancy registers are published annually by EDB in November for K1–K3 places.`,
    },
  ];

  const schema = enJsonLdGraph([
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}${path}#collection`,
      url: `${SITE_URL}${path}`,
      name: `${district.en} Hong Kong Schools Overview`,
      description: `Official POA school nets, SSPA secondary transparency metrics, kindergarten vacancies, and primary school roster in ${district.en}, Hong Kong.`,
      inLanguage: "en",
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${SITE_URL}${path}#breadcrumb` },
    },
    enBreadcrumbJsonLd(path, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "18 Districts", path: "/en#districts" },
      { name: district.en, path },
    ]),
    enFaqJsonLd(path, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "18 Districts", href: "/en#districts" },
        { name: district.en },
      ]}
      tcHref={`/districts/${district.slug}`}
      scHref={`/cn/districts/${district.slug}`}
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        District Overview · {district.zh} · POA Net {nets.p1Nets.join(", ")} · SSPA Net {nets.s1Net}
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        {district.en} Schools Guide: School Nets, EMI Secondary &amp; Vacancies
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Official summary of Primary One Admission nets, secondary medium-of-instruction transparency, and kindergarten supply in {district.en} ({district.zh}), compiled from EDB and CHSC records without fabricated Band rankings.
      </p>

      <EnAnswerCapsule
        title={`${district.en} Key Official Numbers`}
        bullets={[
          `School Nets: POA Primary Net ${nets.p1Nets.join(", ")} (${primarySchools.length} Government & Aided schools on the 2027/28 discretionary roster); SSPA Secondary Net ${nets.s1Net}.`,
          sec
            ? `Secondary Schools (${sec.total} total, ${sec.s1Classes} S1 classes): ${sec.aidedCount} Aided, ${sec.govCount} Government, ${sec.dssCount} DSS; ${sec.emiMath} (${sec.emiMathPct}%) list maths under English in their 2027/28 plans; ${sec.degreeEnrolled} (${sec.degreeEnrolledPct}%) disclose actual bachelor’s enrolment counts or percentages (${sec.pending} pending verification).`
            : "Secondary transparency statistics compiled in the 439-school territory dataset.",
          kg
            ? `Kindergarten Supply: ${kg.vacancy2026_27.k1Y} of ${kg.vacancy2026_27.total} site records (${kg.vacancy2026_27.k1YPct}%) reported K1 vacancies on 3 November 2026; ${kg.closures.fiveYearTotal} KGs closed over 5 academic years (2025 unused capacity: ${kg.enrolment2025.unusedPct}%).`
            : "Kindergarten enrolment & vacancy metrics compiled from EDB datasets.",
        ]}
      />

      <div className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-black/15 p-3 dark:border-white/15">
          <p className="font-mono text-xs text-[var(--p-secondary)]">POA Primary (Roster)</p>
          <p className="mt-1 font-serif text-2xl font-bold">{primarySchools.length}</p>
          <p className="text-xs text-[var(--p-secondary)]">Net {nets.p1Nets.join(", ")}</p>
        </div>
        {sec && (
          <div className="rounded-lg border border-black/15 p-3 dark:border-white/15">
            <p className="font-mono text-xs text-[var(--p-secondary)]">Secondary (EMI Math)</p>
            <p className="mt-1 font-serif text-2xl font-bold">
              {sec.emiMath}/{sec.total}
            </p>
            <p className="text-xs text-[var(--p-secondary)]">{sec.emiMathPct}% listing maths under English (2027/28 plans)</p>
          </div>
        )}
        {sec && (
          <div className="rounded-lg border border-black/15 p-3 dark:border-white/15">
            <p className="font-mono text-xs text-[var(--p-secondary)]">DSS Secondary</p>
            <p className="mt-1 font-serif text-2xl font-bold">{sec.dssCount}</p>
            <p className="text-xs text-[var(--p-secondary)]">
              {sec.dssCount === 0 ? "0 DSS in district" : `${sec.s1Classes} total S1 classes`}
            </p>
          </div>
        )}
        {kg && (
          <div className="rounded-lg border border-black/15 p-3 dark:border-white/15">
            <p className="font-mono text-xs text-[var(--p-secondary)]">2026/27 K1 Vacancies</p>
            <p className="mt-1 font-serif text-2xl font-bold">{kg.vacancy2026_27.k1YPct}%</p>
            <p className="text-xs text-[var(--p-secondary)]">
              {kg.vacancy2026_27.k1Y}/{kg.vacancy2026_27.total} site records
            </p>
          </div>
        )}
      </div>

      {districtNetResults.length > 0 && (
        <section className="mt-10">
          <h2 className="font-serif text-2xl font-bold">2025 POA Central Allocation Part B by Net</h2>
          <p className="mt-1 text-sm text-[var(--p-secondary)]">
            Home-net outcomes for applicants residing in {district.en} nets (EDB Annual Report Appendix V(a)).
          </p>
          <div className="mt-4 w-full min-w-0 max-w-full overflow-x-auto">
            <table className="w-full min-w-[580px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-black/15 dark:border-white/15">
                  <th className="py-2 pr-3 font-semibold">School Net</th>
                  <th className="py-2 pr-3 font-semibold">Part B Total</th>
                  <th className="py-2 pr-3 font-semibold">Top 3 Choices</th>
                  <th className="py-2 pr-3 font-semibold">4th–10th</th>
                  <th className="py-2 font-semibold">Beyond 10th</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 dark:divide-white/10">
                {districtNetResults.map((row) => (
                  <tr key={row.net}>
                    <td className="py-2 pr-3 font-mono font-semibold">Net {row.net}</td>
                    <td className="py-2 pr-3 font-mono">{row.partBTotal25.toLocaleString()}</td>
                    <td className="py-2 pr-3 font-mono">
                      {row.homeNetTop3.toLocaleString()} ({row.top3Pct25}%)
                    </td>
                    <td className="py-2 pr-3 font-mono">{row.homeNet4to10.toLocaleString()}</td>
                    <td className="py-2 font-mono">{row.homeNetBeyond10.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">
          Government &amp; Aided Primary Schools in {district.en} ({primarySchools.length})
        </h2>
        <p className="mt-1 text-sm text-[var(--p-secondary)]">
          Official English names and discretionary quotas from EDB&apos;s 2027/28 Primary One Admission net roster. Note: &ldquo;Quota&rdquo; shows discretionary-stage places for reference within the same net, not Central Allocation seats.
        </p>
        <div className="mt-4 w-full min-w-0 max-w-full overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 dark:border-white/15">
                <th className="py-2 pr-3 font-semibold">School Name (Official English / 中文)</th>
                <th className="py-2 pr-3 font-semibold">Net</th>
                <th className="py-2 pr-3 font-semibold">Type</th>
                <th className="py-2 pr-3 font-semibold">Gender</th>
                <th className="py-2 pr-3 font-semibold">Language</th>
                <th className="py-2 pr-3 font-semibold">S1 Link</th>
                <th className="py-2 font-semibold">DP Quota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {primarySchools.map((s) => (
                <tr key={s.no}>
                  <td className="py-2 pr-3">
                    <span className="block font-medium">{s.nameEn}</span>
                    <span className="block text-xs text-[var(--p-secondary)]">{s.nameZh}</span>
                  </td>
                  <td className="py-2 pr-3 font-mono">{s.net}</td>
                  <td className="py-2 pr-3">{s.financeEn}</td>
                  <td className="py-2 pr-3">{s.genderEn}</td>
                  <td className="py-2 pr-3">{s.languageEn}</td>
                  <td className="py-2 pr-3">{s.throughTrainEn}</td>
                  <td className="py-2 font-mono">{s.quota}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 rounded-xl border border-black/10 p-4 text-sm leading-6 text-[var(--p-secondary)] dark:border-white/10">
        <p className="font-semibold text-[var(--p-fg)]">Full School-by-School Profiles &amp; Cross-District Tools</p>
        <p className="mt-1">
          Inspect full school tables, tuition history, and kindergarten profiles for {district.en} on our{" "}
          <Link href={`/districts/${district.slug}`} className="underline">Traditional Chinese District Page</Link>{" "}
          ({" "}
          <Link href={`/cn/districts/${district.slug}`} className="underline">Simplified Chinese</Link>
          ), or view the{" "}
          <Link href="/en/datasets/secondary-emi-dse-2026" className="underline">439-School Secondary EMI Dataset</Link>{" "}
          and{" "}
          <Link href="/en/guides/primary-one-admission" className="underline">POA Guide</Link>.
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

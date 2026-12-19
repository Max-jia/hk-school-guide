import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import AdSlot from "@/components/ads/AdSlot";
import PartnerScenarioCard from "@/components/monetization/PartnerScenarioCard";
import {
  INTERNATIONAL_REGION_EN,
  INTERNATIONAL_SCHOOLS,
  INTL_CHECKED_ON,
  getInternationalAcademicYearEn,
  getInternationalGradeEn,
  getInternationalLevyNoteEn,
  getInternationalSchoolById,
  getInternationalSchoolStats,
  getPeerInternationalSchools,
} from "@/lib/international-schools";
import {
  enBreadcrumbJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
} from "@/lib/en-data";
import { SITE_URL } from "@/lib/seo";
import { WEBSITE_ID, serializeJsonLd } from "@/lib/structured-data";

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

function fmtHkd(value: number): string {
  return `HK$${value.toLocaleString("en-US")}`;
}

function fmtFeeRange(minFee: number, maxFee: number): string {
  return minFee === maxFee
    ? fmtHkd(minFee)
    : `${fmtHkd(minFee)} – ${fmtHkd(maxFee)}`;
}

function fmtDelta(diff: number, baselineLabel: string): string {
  if (diff === 0) return `Equal to ${baselineLabel}`;
  const abs = fmtHkd(Math.abs(diff));
  return diff > 0
    ? `${abs}/yr above ${baselineLabel}`
    : `${abs}/yr below ${baselineLabel}`;
}

export function generateStaticParams() {
  return INTERNATIONAL_SCHOOLS.map((s) => ({ slug: s.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const school = getInternationalSchoolById(slug);
  if (!school) return {};
  const feeRange = fmtFeeRange(school.minFee, school.maxFee);
  const cohortNote =
    school.feeStatus === "previous_cert"
      ? " (previous EDB cert reference)"
      : school.feeStatus === "2026_calendar"
        ? " (2026/27 calendar year)"
        : " (2026/27 verified)";
  return enPageMetadata({
    path: `/en/international-schools/${school.id}`,
    title: `${school.nameEn} Tuition Fees 2026/27, Capital Levy & Curriculum`,
    description: `${school.nameEn} annual tuition is ${feeRange}/yr${cohortNote}. Curriculum: ${school.curriculumEn}. Verified capital levy, debenture rules, EDB Fee Certificate PDF, and peer comparisons.`,
    languages: {
      "zh-Hant-HK": `/international-schools/${school.id}`,
      "zh-Hans": `/cn/international-schools/${school.id}`,
      en: `/en/international-schools/${school.id}`,
      "x-default": `/international-schools/${school.id}`,
    },
  });
}

export default async function EnInternationalSchoolDetailPage({ params }: Props) {
  const { slug } = await params;
  const school = getInternationalSchoolById(slug);
  if (!school) notFound();

  const path = `/en/international-schools/${school.id}`;
  const stats = getInternationalSchoolStats();
  const regionStat = stats.byRegion.find((r) => r.region === school.region);
  const regionLabel = INTERNATIONAL_REGION_EN[school.region];
  const levyNoteEn = getInternationalLevyNoteEn(school);
  const peers = getPeerInternationalSchools(school, 4);

  const feeRange = fmtFeeRange(school.minFee, school.maxFee);
  const sixYearMin = school.minFee * 6;
  const sixYearMax = school.maxFee * 6;
  const vsAllMedian = school.minFee - stats.medianStartFee2026;
  const vsRegionMedian = regionStat
    ? school.minFee - regionStat.medianStartFee
    : 0;

  const cohortBadge =
    school.feeStatus === "previous_cert"
      ? "Previous cert reference — confirm current cohort"
      : school.feeStatus === "2026_calendar"
        ? "2026/27 calendar year"
        : "Verified 2026/27";

  const faqs = [
    {
      question: `How much is annual tuition at ${school.nameEn} in 2026/27?`,
      answer: `${school.nameEn} publishes annual tuition of ${feeRange}/year across ${school.grades.length} grade/stream ${school.grades.length === 1 ? "band" : "bands"} (${cohortBadge}). Figures cover tuition only and exclude capital levies, debentures, school buses, meals, uniforms, and optional exams.`,
    },
    {
      question: `Does ${school.nameEn} require a capital levy or debenture?`,
      answer: `${levyNoteEn} Holding a debenture, capital note, or nomination right never guarantees admission; applicants must still pass school assessments subject to seat availability.`,
    },
    {
      question: `What curriculum does ${school.nameEn} offer and how does its starting fee compare?`,
      answer: `${school.nameEn} offers: ${school.curriculumEn}. Its starting tuition of ${fmtHkd(school.minFee)}/year is ${fmtDelta(vsAllMedian, `the 2026/27 Hong Kong median (${fmtHkd(stats.medianStartFee2026)}/yr)`)} and ${fmtDelta(vsRegionMedian, `the ${regionLabel} median (${fmtHkd(regionStat?.medianStartFee ?? 0)}/yr)`)}.`,
    },
  ];

  const schema = enJsonLdGraph([
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}${path}#webpage`,
      url: `${SITE_URL}${path}`,
      name: `${school.nameEn} Tuition Fees 2026/27, Capital Levy & Curriculum`,
      description: `Verified EDB Fee Certificate tuition schedule, levy/debenture notes, and peer comparison for ${school.nameEn}.`,
      inLanguage: "en",
      dateModified: INTL_CHECKED_ON,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${SITE_URL}${path}#breadcrumb` },
    },
    enBreadcrumbJsonLd(path, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "International Schools", path: "/en/international-schools" },
      { name: school.nameEn, path },
    ]),
    enFaqJsonLd(path, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "International Schools", href: "/en/international-schools" },
        { name: school.nameEn },
      ]}
      tcHref={`/international-schools/${school.id}`}
      scHref={`/cn/international-schools/${school.id}`}
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        {regionLabel} · Verified {INTL_CHECKED_ON} · {cohortBadge}
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,40px)] font-bold leading-[1.12]">
        {school.nameEn} Tuition Fees &amp; Curriculum (2026/27)
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Verified EDB Fee Certificate tuition schedule, capital levy and debenture summary, curriculum pathways, and comparable Hong Kong international schools for <strong className="text-[var(--p-fg)]">{school.nameEn}</strong>.
      </p>

      {school.feeStatus === "previous_cert" && (
        <div
          role="note"
          className="my-5 rounded-xl border border-amber-400/60 bg-amber-50/90 p-4 text-sm leading-6 text-amber-950 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-100"
        >
          <strong>Data Caveat (Previous Certificate):</strong> Current-cohort 2026/27 EDB Fee Certificates were not yet reflected online at the {INTL_CHECKED_ON} verification check. Confirm the live tuition schedule directly with {school.nameEn} before applying.
        </div>
      )}

      <EnAnswerCapsule
        title={`Key Fee & Curriculum Takeaways — ${school.nameEn}`}
        bullets={[
          `Annual Tuition Range (tuition only): ${feeRange}/year across ${school.grades.length} published grade/stream ${school.grades.length === 1 ? "band" : "bands"}.`,
          `Market Position: Starting tuition (${fmtHkd(school.minFee)}/yr) is ${fmtDelta(vsAllMedian, `the 2026/27 HK median of ${fmtHkd(stats.medianStartFee2026)}/yr`)} and ${fmtDelta(vsRegionMedian, `the ${regionLabel} median of ${fmtHkd(regionStat?.medianStartFee ?? 0)}/yr`)}.`,
          `Curriculum Pathway: ${school.curriculumEn} (${school.curricula.join(", ")}).`,
          `Levies & Debentures: ${levyNoteEn}`,
        ]}
      />

      <section className="mt-10">
        <h2 className="font-serif text-2xl font-bold">
          1. Verified Tuition Schedule by Grade / Stream
        </h2>
        <p className="mt-1 text-sm text-[var(--p-secondary)]">
          Tuition only in HKD. Excludes capital levies, debentures, application/assessment fees, school buses, meals, uniforms, and optional exams.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-black/15 dark:border-white/15">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/15 bg-stone-50 dark:border-white/15 dark:bg-white/5">
                <th className="px-4 py-3 font-semibold">Grade / Stream</th>
                <th className="px-4 py-3 font-semibold">Annual Tuition (HKD)</th>
                <th className="px-4 py-3 font-semibold">Academic Year / Status</th>
              </tr>
            </thead>
            <tbody>
              {school.grades.map((g, idx) => (
                <tr
                  key={`${g.gradeTc}-${g.academicYearTc}-${idx}`}
                  className="border-b border-black/10 last:border-b-0 dark:border-white/10"
                >
                  <td className="px-4 py-3 font-medium">
                    {getInternationalGradeEn(g.gradeTc)}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold whitespace-nowrap">
                    {fmtHkd(g.annualFee)}
                  </td>
                  <td className="px-4 py-3 text-[var(--p-secondary)]">
                    {getInternationalAcademicYearEn(g.academicYearTc)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-6 text-[var(--p-secondary)]">
          <strong>Illustrative 6-Year Tuition Subtotal (static rates):</strong>{" "}
          {sixYearMin === sixYearMax
            ? fmtHkd(sixYearMin)
            : `${fmtHkd(sixYearMin)} – ${fmtHkd(sixYearMax)}`}{" "}
          (calculated as published annual fee × 6 years; assumes no annual fee increases and excludes all levies, debentures, and ancillary costs).
        </p>
      </section>

      <AdSlot placement="report_mid" locale="en" />

      <section className="mt-10">
        <h2 className="font-serif text-2xl font-bold">
          2. Capital Levy, Debenture &amp; Official Sources
        </h2>
        <div className="mt-4 rounded-xl border border-black/15 p-5 text-sm leading-7 dark:border-white/15">
          <div className="mb-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-black/15 px-2.5 py-1 font-medium dark:border-white/15">
              Capital levy flag: {school.hasCapitalLevy ? "Yes" : "None listed"}
            </span>
            <span className="rounded-full border border-black/15 px-2.5 py-1 font-medium dark:border-white/15">
              Debenture / note option: {school.hasDebenture ? "Yes" : "None listed"}
            </span>
          </div>
          <p className="text-[var(--p-fg)]">{levyNoteEn}</p>
          <p className="mt-2 text-xs text-[var(--p-secondary)]">
            Note: Holding a debenture, capital note, or nomination right never guarantees admission; applicants must still satisfy school assessment and seat-availability requirements.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <a
              href={school.feeCertificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-black/25 px-3.5 py-2 font-medium hover:bg-black/5 dark:border-white/25"
            >
              EDB Fee Certificate (PDF) ↗
            </a>
            <a
              href={school.schoolFeesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-black/25 px-3.5 py-2 font-medium hover:bg-black/5 dark:border-white/25"
            >
              Official School Tuition Page ↗
            </a>
            {school.edbProfileUrls.map((url, idx) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-black/25 px-3.5 py-2 font-medium hover:bg-black/5 dark:border-white/25"
              >
                EDB School Profile{school.edbProfileUrls.length > 1 ? ` ${idx + 1}` : ""} ↗
              </a>
            ))}
            {school.reportSlugs.map((reportSlug) => (
              <Link
                key={reportSlug}
                href={`/reports/${reportSlug}`}
                className="rounded-lg border border-black/30 bg-black/[0.04] px-3.5 py-2 font-semibold hover:bg-black/10 dark:border-white/30 dark:bg-white/10"
              >
                8-Chapter Deep Report (ZH) →
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">
          3. Compare Similar Hong Kong International Schools
        </h2>
        <p className="mt-1 text-sm text-[var(--p-secondary)]">
          Selected by shared curriculum pathways, campus group/region, and closest starting annual tuition.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-black/15 dark:border-white/15">
          <table className="w-full min-w-[660px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-black/15 bg-stone-50 dark:border-white/15 dark:bg-white/5">
                <th className="px-4 py-3 font-semibold">School</th>
                <th className="px-4 py-3 font-semibold">Region</th>
                <th className="px-4 py-3 font-semibold">Curriculum</th>
                <th className="px-4 py-3 font-semibold">Annual Tuition (HKD)</th>
                <th className="px-4 py-3 font-semibold">vs {school.nameEn.split(" (")[0]} Start</th>
              </tr>
            </thead>
            <tbody>
              {peers.map((peer) => {
                const startDiff = peer.minFee - school.minFee;
                return (
                  <tr
                    key={peer.id}
                    className="border-b border-black/10 last:border-b-0 dark:border-white/10"
                  >
                    <td className="px-4 py-3 font-medium">
                      <Link
                        href={`/en/international-schools/${peer.id}`}
                        className="underline underline-offset-2"
                      >
                        {peer.nameEn}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[var(--p-secondary)]">
                      {peer.region === "hk_island"
                        ? "HK Island"
                        : peer.region === "kowloon"
                          ? "Kowloon"
                          : peer.region === "new_territories"
                            ? "NT / Islands"
                            : "ESF"}
                    </td>
                    <td className="px-4 py-3 text-[var(--p-secondary)]">
                      {peer.curricula.join(", ")}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold whitespace-nowrap">
                      {fmtFeeRange(peer.minFee, peer.maxFee)}
                    </td>
                    <td className="px-4 py-3 font-mono whitespace-nowrap text-[var(--p-secondary)]">
                      {startDiff === 0
                        ? "Same"
                        : `${startDiff > 0 ? "+" : "-"}${fmtHkd(Math.abs(startDiff))}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
          <Link href="/en/international-schools" className="underline underline-offset-4">
            ← All 52 International Schools
          </Link>
          <Link
            href="/en/datasets/international-school-fees-2026"
            className="underline underline-offset-4"
          >
            Full 52-School Dataset &amp; CSV →
          </Link>
          <Link
            href="/en/guides/international-schools-hong-kong"
            className="underline underline-offset-4"
          >
            Year-1 Budgets &amp; Debenture Guide →
          </Link>
        </div>
      </section>

      <PartnerScenarioCard
        partnerId="hk-overseas-admissions"
        placement="en_intl_school_partner"
        pageType="en_school"
        locale="en"
        customHeadline={`Planning Admissions for ${school.nameEn} or Peer Campuses?`}
        customSummary="Reserved for transparent, licensed consultancies supporting international school placement, IB/A-Level transition, and global university pathways (zero guaranteed-admission claims)."
      />

      <AdSlot placement="blog_after_article" locale="en" />
      <EnFaqSection items={faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
    </EnglishShell>
  );
}

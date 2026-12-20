import Link from "next/link";
import type { Metadata } from "next";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import AdSlot from "@/components/ads/AdSlot";
import PartnerScenarioCard from "@/components/monetization/PartnerScenarioCard";
import JupasScoresExplorerClient from "@/components/JupasScoresExplorerClient";
import { UGC_UNIVERSITIES } from "@/lib/dse-jupas";
import {
  JUPAS_ALL_PROGRAMMES,
  JUPAS_SCORES_CHECKED_ON,
  JUPAS_SCORES_CSV_PATH,
  JUPAS_UNIVERSITY_IDS,
  formatScoreNum,
  getJupasGlobalStats,
  getJupasUniversityBundle,
  uniScoreBasisLabel,
  uniWarningText,
  type JupasUniversityId,
} from "@/lib/jupas-scores";
import {
  enBreadcrumbJsonLd,
  enDatasetJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
} from "@/lib/en-data";
import { SITE_URL } from "@/lib/seo";
import { SITE_CONTACT_EMAIL, WEBSITE_ID, serializeJsonLd } from "@/lib/structured-data";

const INDEX_PATH = "/en/jupas-scores";

function enUniSummaries() {
  const stats = getJupasGlobalStats();
  return stats.byUniversity.map((u) => {
    const full = UGC_UNIVERSITIES.find((x) => x.id === u.id)!;
    return {
      id: u.id,
      shortEn: u.shortEn,
      label: full.nameEn,
      totalProgrammes: u.totalProgrammes,
      primaryMetric: u.primaryMetric,
    };
  });
}

export function enJupasScoresIndexMetadata(): Metadata {
  const stats = getJupasGlobalStats();
  return enPageMetadata({
    path: INDEX_PATH,
    title: `2026 Hong Kong JUPAS Admission Scores (${stats.totalProgrammes} Programmes, 8 UGC Universities)`,
    description: `Verified 2026 JUPAS Main Round admission scores across all 8 Hong Kong UGC-funded universities (${stats.totalProgrammes} programmes, ${stats.totalPublishedNumeric} with numeric scores) extracted from official PDFs with free CSV download.`,
    languages: {
      "zh-Hant-HK": "/jupas-scores",
      "zh-Hans": "/cn/jupas-scores",
      en: INDEX_PATH,
      "x-default": "/jupas-scores",
    },
  });
}

export function EnJupasScoresIndexPage() {
  const stats = getJupasGlobalStats();
  const summaries = enUniSummaries();

  const faqs = [
    {
      question: "Why cannot PolyU or HKBU raw JUPAS scores be compared directly to HKU or CUHK?",
      answer:
        "Universities publish scores under incompatible bases. PolyU multiplies 8.5-point subject grades by programme weightings (5, 7, or 10), yielding ~150–350 totals. HKBU publishes a weighted Best 5 Mean score alongside individual subject profiles at Median/LQ rather than a median total. Within CUHK, JS4501 (MBChB) and JS4502 (MBChB-GPS) retain the 7-point scale while most other programmes use 8.5-point bonuses.",
    },
    {
      question: "Do 2026 JUPAS admission scores guarantee admission in 2027?",
      answer:
        "No. All figures reflect 2026 Main Round historical offers and are provided strictly for reference. Year-on-year outcomes shift with applicant pools, formula changes (for instance, CityUHK standardised 2027 entry to 5 subjects and 3 weighting tiers), interviews, and band choices.",
    },
    {
      question: "Can researchers or journalists reuse the 2026 JUPAS CSV dataset?",
      answer: `Yes. The consolidated ${stats.totalProgrammes}-row CSV is published under CC BY-NC 4.0 (Attribution-NonCommercial). Citations must preserve each university's original PDF URL, cohort year (2026), and scoring basis.`,
    },
  ];

  const schema = enJsonLdGraph([
    enDatasetJsonLd({
      path: INDEX_PATH,
      name: "Hong Kong 8 UGC Universities 2026 JUPAS Admission Scores (337 Programmes)",
      description:
        "Structured official dataset of 2026 JUPAS Main Round admission scores across HKU, CUHK, HKUST, PolyU, CityUHK, HKBU, Lingnan University, and EdUHK extracted directly from university and JUPAS PDFs.",
      dateModified: JUPAS_SCORES_CHECKED_ON,
      temporalCoverage: "2026/2027",
      variableMeasured: [
        "JUPAS Catalogue Code",
        "Official Programme Score Formula & Weightings",
        "Median / Upper Quartile / Lower Quartile / Mean Admission Scores",
        "2027 Conversion Scale & Entrance Requirement Notes",
      ],
      distributions: [
        {
          name: `2026 Hong Kong 8 UGC JUPAS Admission Scores CSV (${stats.totalProgrammes} rows)`,
          contentUrl: JUPAS_SCORES_CSV_PATH,
          encodingFormat: "text/csv",
        },
      ],
    }),
    enBreadcrumbJsonLd(INDEX_PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "2026 JUPAS Admission Scores", path: INDEX_PATH },
    ]),
    enFaqJsonLd(INDEX_PATH, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "2026 JUPAS Admission Scores" },
      ]}
      tcHref="/jupas-scores"
      scHref="/cn/jupas-scores"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        Official Open Dataset · 8 UGC PDFs Verified {JUPAS_SCORES_CHECKED_ON}
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,40px)] font-bold leading-[1.12]">
        2026 Hong Kong JUPAS Admission Scores ({stats.totalProgrammes} Programmes)
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Search and inspect verified 2026 Main Round admission scores across all eight Hong Kong UGC-funded universities (HKU, CUHK, HKUST, PolyU, CityUHK, HKBU, LU, and EdUHK) — complete with original scoring scales, subject weightings, and direct official PDF links.
      </p>

      <EnAnswerCapsule
        title="Key Verified Summary (2026 JUPAS Main Round)"
        bullets={[
          `Coverage: ${stats.totalProgrammes} official programmes across 8 UGC-funded universities (${stats.totalPublishedNumeric} with published numeric scores; 4 officially marked new for 2027 or insufficient reference data).`,
          "Incompatible Scales: PolyU multiplies 8.5-pt scores into ~150–350 totals; HKBU publishes weighted Best 5 Mean (not median total); CUHK MBChB (JS4501/JS4502) retains the 7-pt scale.",
          "2027 Revision Watch: CityUHK standardised 2027 entry to 5 subjects and 3 weighting tiers (1.0/1.25/1.5) — do not plug 2026 totals directly into 2027 formulae.",
        ]}
      />

      <div className="mt-5 flex flex-wrap gap-3 text-sm font-medium">
        <Link
          href="/en/tools/dse-jupas-calculator"
          className="rounded-xl bg-[var(--p-fg)] px-4 py-2.5 text-[var(--p-bg)] no-underline hover:opacity-90"
        >
          Open 2027 HKDSE &amp; JUPAS Calculator →
        </Link>
        <a
          href={JUPAS_SCORES_CSV_PATH}
          download
          className="rounded-xl border border-black/15 px-4 py-2.5 no-underline hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
        >
          Download Consolidated CSV ({stats.totalProgrammes} rows)
        </a>
      </div>

      <section className="mt-8">
        <h2 className="font-serif text-xl font-bold">Browse by University (8 UGC Pages)</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {JUPAS_UNIVERSITY_IDS.map((uniId) => {
            const bundle = getJupasUniversityBundle(uniId);
            return (
              <Link
                key={uniId}
                href={`/en/jupas-scores/${uniId}`}
                className="rounded-2xl border border-black/15 p-4 no-underline transition-colors hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--p-secondary)]">
                    {bundle.university.jupasPrefix}* · {bundle.university.gerCode}
                  </span>
                  <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-medium dark:bg-white/10">
                    {bundle.meta.totalProgrammes}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-base font-bold">{bundle.university.shortEn}</h3>
                <p className="mt-1 text-xs leading-5 text-[var(--p-secondary)]">
                  {uniScoreBasisLabel(uniId, "en")}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <JupasScoresExplorerClient
        locale="en"
        programmes={JUPAS_ALL_PROGRAMMES}
        universities={summaries}
      />

      <section className="mt-10 rounded-2xl border border-black/15 p-5 dark:border-white/15">
        <h2 className="font-serif text-lg font-bold">Cite &amp; Reuse This Dataset (CC BY-NC 4.0)</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--p-secondary)]">
          Source: hkschool.guide, &ldquo;2026 Hong Kong 8 UGC Universities JUPAS Admission Scores&rdquo; ({stats.totalProgrammes} programmes, verified {JUPAS_SCORES_CHECKED_ON}). Every row preserves its original official university or JUPAS PDF URL.
        </p>
        <p className="mt-2 text-xs text-[var(--p-secondary)]">
          Corrections or press enquiries:{" "}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`} className="underline underline-offset-4">
            {SITE_CONTACT_EMAIL}
          </a>
        </p>
      </section>

      <AdSlot placement="directory_mid" locale="en" />

      <PartnerScenarioCard
        partnerId="hk-overseas-admissions"
        placement="jupas_scores_partner_en"
        pageType="tool"
        locale="en"
        customHeadline="Dual-Track JUPAS & Overseas University Planning Slot"
        customSummary="Reserved for transparent, licensed admissions advisers (no guaranteed-offer claims) helping HKDSE families pair JUPAS choices with UK, Australian, and US applications."
      />

      <EnFaqSection items={faqs} />
    </EnglishShell>
  );
}

export function enJupasUniversityMetadata(uniId: JupasUniversityId): Metadata {
  const bundle = getJupasUniversityBundle(uniId);
  const u = bundle.university;
  const path = `/en/jupas-scores/${uniId}`;
  return enPageMetadata({
    path,
    title: `2026 ${u.shortEn} JUPAS Admission Scores (${bundle.meta.totalProgrammes} Programmes, 2027 Scale)`,
    description: `Verified 2026 ${u.nameEn} JUPAS Main Round admission scores extracted from official PDF (${bundle.meta.totalProgrammes} programmes), plus 2027 GER (${u.gerCode}), score scale, and flexible admission rules.`,
    languages: {
      "zh-Hant-HK": `/jupas-scores/${uniId}`,
      "zh-Hans": `/cn/jupas-scores/${uniId}`,
      en: path,
      "x-default": `/jupas-scores/${uniId}`,
    },
  });
}

export function EnJupasUniversityPage({ uniId }: { uniId: JupasUniversityId }) {
  const bundle = getJupasUniversityBundle(uniId);
  const u = bundle.university;
  const path = `/en/jupas-scores/${uniId}`;
  const url = `${SITE_URL}${path}`;
  const summaries = enUniSummaries();
  const warning = uniWarningText(uniId, "en");
  const metricLabel = bundle.meta.primaryMetric === "mean" ? "Mean" : "Median";
  const rangeText =
    bundle.minPrimaryScore !== null && bundle.maxPrimaryScore !== null
      ? `${formatScoreNum(bundle.minPrimaryScore)} – ${formatScoreNum(bundle.maxPrimaryScore)}`
      : "—";

  const faqs = [
    {
      question: `What are ${u.shortEn}'s 2027 general entrance requirements and scoring scale?`,
      answer: `${u.nameEn} requires ${u.gerCode} as its 2027 minimum. ${u.noteEn}${
        u.exceptionEn ? ` ${u.exceptionEn}` : ""
      }`,
    },
    {
      question: `Does ${u.shortEn} offer flexible admissions if one subject misses a level?`,
      answer: u.flexibleRuleEn,
    },
    {
      question: `Where do these ${u.shortEn} 2026 admission scores come from?`,
      answer: `All ${bundle.meta.totalProgrammes} programmes (${bundle.meta.publishedNumericCount} numeric) were parsed directly from the official ${u.shortEn} 2026 JUPAS admission scores PDF on ${JUPAS_SCORES_CHECKED_ON}.`,
    },
  ];

  const schema = enJsonLdGraph([
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: `2026 ${u.shortEn} JUPAS Admission Scores`,
      inLanguage: "en",
      dateModified: JUPAS_SCORES_CHECKED_ON,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    enBreadcrumbJsonLd(path, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "2026 JUPAS Admission Scores", path: INDEX_PATH },
      { name: u.shortEn, path },
    ]),
    enFaqJsonLd(path, faqs),
  ]);

  const otherUnis = JUPAS_UNIVERSITY_IDS.filter((id) => id !== uniId).map((id) =>
    getJupasUniversityBundle(id),
  );

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "2026 JUPAS Scores", href: INDEX_PATH },
        { name: u.shortEn },
      ]}
      tcHref={`/jupas-scores/${uniId}`}
      scHref={`/cn/jupas-scores/${uniId}`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        {u.jupasPrefix}* · Official 2026 PDF Verified {JUPAS_SCORES_CHECKED_ON}
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,40px)] font-bold leading-[1.12]">
        2026 {u.nameEn} JUPAS Admission Scores
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        {u.noteEn}
      </p>

      <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-black/15 p-4 dark:border-white/15">
          <p className="m-0 text-xs text-[var(--p-secondary)]">2027 Min. GER</p>
          <p className="m-0 mt-1 font-mono text-2xl font-bold">{u.gerCode}</p>
        </div>
        <div className="rounded-2xl border border-black/15 p-4 dark:border-white/15">
          <p className="m-0 text-xs text-[var(--p-secondary)]">Programmes Indexed</p>
          <p className="m-0 mt-1 font-mono text-2xl font-bold">
            {bundle.meta.totalProgrammes}
            <span className="ml-1.5 text-xs font-normal text-[var(--p-secondary)]">
              ({bundle.meta.publishedNumericCount} numeric)
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-black/15 p-4 dark:border-white/15">
          <p className="m-0 text-xs text-[var(--p-secondary)]">2026 {metricLabel} Range</p>
          <p className="m-0 mt-1 font-mono text-2xl font-bold">{rangeText}</p>
        </div>
        <div className="rounded-2xl border border-black/15 p-4 dark:border-white/15">
          <p className="m-0 text-xs text-[var(--p-secondary)]">Official Source PDF</p>
          <a
            href={bundle.meta.sourcePdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-sm font-semibold underline underline-offset-4"
          >
            Open 2026 PDF ↗
          </a>
        </div>
      </section>

      {warning && (
        <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm leading-6">
          {warning}
        </p>
      )}

      <JupasScoresExplorerClient
        locale="en"
        programmes={bundle.programmes}
        universities={summaries}
        lockedUniversity={uniId}
      />

      <section className="mt-8 rounded-2xl border border-black/15 p-5 dark:border-white/15">
        <h2 className="font-serif text-lg font-bold">
          {u.shortEn} Flexible Admissions &amp; Official Notes
        </h2>
        <p className="mt-2 text-sm leading-7">
          <strong>2027 Flexible Admissions: </strong>
          {u.flexibleRuleEn}
        </p>
        {bundle.meta.footnotesEn.length > 0 && (
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-6 text-[var(--p-secondary)]">
            {bundle.meta.footnotesEn.slice(0, 6).map((note, idx) => (
              <li key={`${uniId}-en-fn-${idx}`}>{note}</li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
          <Link href="/en/tools/dse-jupas-calculator" className="underline underline-offset-4">
            Open 2027 HKDSE &amp; JUPAS Calculator →
          </Link>
          <Link href={INDEX_PATH} className="underline underline-offset-4">
            Back to All 8 UGC Universities →
          </Link>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-lg font-bold">Other 7 UGC Universities</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {otherUnis.map((ob) => (
            <Link
              key={ob.id}
              href={`/en/jupas-scores/${ob.id}`}
              className="rounded-full border border-black/15 px-3.5 py-1.5 text-sm no-underline hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
            >
              {ob.university.shortEn} ({ob.meta.totalProgrammes})
            </Link>
          ))}
        </div>
      </section>

      <AdSlot placement="directory_mid" locale="en" />

      <PartnerScenarioCard
        partnerId="hk-overseas-admissions"
        placement={`jupas_scores_${uniId}_partner_en`}
        pageType="tool"
        locale="en"
        customHeadline={`${u.shortEn} & Overseas Dual-Track Planning Slot`}
        customSummary="Reserved for transparent, licensed admissions advisers (no guaranteed-offer claims) helping HKDSE families compare JUPAS Band A options with overseas universities."
      />

      <EnFaqSection items={faqs} />
    </EnglishShell>
  );
}

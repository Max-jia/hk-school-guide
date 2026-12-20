import Link from "next/link";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import AdSlot from "@/components/ads/AdSlot";
import PartnerScenarioCard from "@/components/monetization/PartnerScenarioCard";
import DseJupasCalculatorClient from "@/components/DseJupasCalculatorClient";
import { DSE_JUPAS_CHECKED_ON, UGC_UNIVERSITIES } from "@/lib/dse-jupas";
import {
  enBreadcrumbJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
} from "@/lib/en-data";
import { SITE_URL } from "@/lib/seo";
import { ORGANIZATION_ID, WEBSITE_ID, serializeJsonLd } from "@/lib/structured-data";

const PATH = "/en/tools/dse-jupas-calculator";

export const metadata = enPageMetadata({
  path: PATH,
  title: "2027 HKDSE & JUPAS Score Calculator (All 8 UGC Universities, 332A Check)",
  description:
    "Verified 2027 JUPAS score calculator for all 8 Hong Kong UGC universities: compare standard 7-point vs 8.5-point bonus Best 5/6, check 332A33/332A22 eligibility, and export official 2027 dates (.ics).",
  languages: {
    "zh-Hant-HK": "/tools/dse-jupas-calculator",
    "zh-Hans": "/cn/tools/dse-jupas-calculator",
    en: PATH,
    "x-default": "/tools/dse-jupas-calculator",
  },
});

export default function EnDseJupasCalculatorPage() {
  const url = `${SITE_URL}${PATH}`;
  const faqs = [
    {
      question: "Which Hong Kong UGC universities use the 8.5-point bonus scale for 2027 JUPAS entry?",
      answer: `Based on official 2027 JUPAS publications verified on ${DSE_JUPAS_CHECKED_ON}, five universities adopt the 8.5-point bonus scale (5**=8.5, 5*=7, 5=5.5): HKU, CUHK (except JS4501 MBChB and JS4502 MBChB-GPS, which retain 7/6/5/4/3/2/1), HKUST, PolyU, and CityUHK. HKBU, Lingnan University (LU), and EdUHK use the standard 7-point scale.`,
    },
    {
      question: "Does Citizenship and Social Development (Attained) count toward Best 5 or Best 6?",
      answer:
        "No. Across all eight UGC-funded universities, 'Attained' in Citizenship and Social Development (or Level 2+ in past Liberal Studies where accepted) fulfills eligibility only and carries zero points in admission score calculations.",
    },
    {
      question: "What is the difference between 332A33 and 332A22?",
      answer:
        "Six UGC universities (HKU, CUHK, HKUST, PolyU, CityUHK, HKBU) require a general minimum of 332A33 (Level 3 in two electives). Lingnan University and EdUHK require 332A22 (Level 2 in two electives). Applicants missing one level may still qualify for flexible consideration under Band A subject to official criteria.",
    },
    {
      question: "When are 2027 HKDSE results and JUPAS Main Round offers released?",
      answer:
        "Per JUPAS 2027 Key Dates and Deadlines V1.1.pdf, 2027 HKDSE results are released on 14 July 2027 (post-DSE choice modification runs 14 July 3:00 pm – 16 July 3:00 pm). Main Round offers are announced on 4 August 2027 at 9:00 am, with the acceptance fee due 5 August 2027 at 5:00 pm.",
    },
  ];

  const schema = enJsonLdGraph([
    {
      "@type": "WebApplication",
      "@id": `${url}#application`,
      url,
      name: "2027 HKDSE & JUPAS Score Calculator (8 UGC Universities)",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      provider: { "@id": ORGANIZATION_ID },
      inLanguage: "en",
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: "2027 HKDSE & JUPAS Score Calculator (All 8 UGC Universities, 332A Check)",
      inLanguage: "en",
      dateModified: DSE_JUPAS_CHECKED_ON,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": `${url}#application` },
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    enBreadcrumbJsonLd(PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "2027 HKDSE & JUPAS Calculator", path: PATH },
    ]),
    enFaqJsonLd(PATH, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "2027 HKDSE & JUPAS Calculator" },
      ]}
      tcHref="/tools/dse-jupas-calculator"
      scHref="/cn/tools/dse-jupas-calculator"
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        Interactive Tool · Official UGC &amp; JUPAS PDFs Verified {DSE_JUPAS_CHECKED_ON}
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,40px)] font-bold leading-[1.12]">
        2027 HKDSE &amp; JUPAS Score Calculator (8 UGC Universities)
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        Compare your standard 7-point vs. 8.5-point bonus Best 5 and Best 6 scores, diagnose 332A33 / 332A22 eligibility across all eight Hong Kong UGC-funded universities, and download the official JUPAS 2027 key dates calendar (.ics).
      </p>

      <EnAnswerCapsule
        title="2027 UGC JUPAS Rules at a Glance"
        bullets={[
          "Scale Split: 5 universities use the 8.5-point bonus scale (HKU, CUHK*, HKUST, PolyU, CityUHK); 3 use the standard 7-point scale (HKBU, LU, EdUHK). *CUHK JS4501 MBChB and JS4502 MBChB-GPS retain the 7-point scale.",
          "General Entrance Requirements: 6 universities require 332A33; Lingnan University and EdUHK require 332A22.",
          "Key 2027 Dates: HKDSE results release 14 Jul 2027; choice modification closes 16 Jul 2027 (3:00 pm); Main Round offers release 4 Aug 2027 (9:00 am).",
        ]}
      />

      <DseJupasCalculatorClient locale="en" />

      <section className="mt-8 rounded-2xl border border-black/15 p-5 dark:border-white/15">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="m-0 font-serif text-lg font-bold">
              Check 2026 Official JUPAS Admission Scores (337 Programmes)
            </h2>
            <p className="m-0 mt-1 text-sm text-[var(--p-secondary)]">
              Compare your estimated Best 5 / 6 against verified 2026 Main Round PDF scores across all 8 UGC universities:
            </p>
          </div>
          <Link
            href="/en/jupas-scores"
            className="rounded-xl bg-[var(--p-fg)] px-4 py-2 text-sm font-medium text-[var(--p-bg)] no-underline hover:opacity-90"
          >
            Browse All 8 Universities →
          </Link>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {UGC_UNIVERSITIES.map((u) => (
            <Link
              key={u.id}
              href={`/en/jupas-scores/${u.id}`}
              className="rounded-full border border-black/15 px-3 py-1 text-xs font-medium no-underline hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
            >
              {u.shortEn}
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-8 flex flex-wrap gap-4 text-sm font-medium">
        <Link href="/en/datasets/secondary-emi-dse-2026" className="underline underline-offset-4">
          Explore 439 Secondary EMI &amp; DSE Transparency Dataset →
        </Link>
        <Link href="/en/international-schools" className="underline underline-offset-4">
          Compare 52 International Schools (IB / A-Level / AP) →
        </Link>
      </div>

      <AdSlot placement="tool_after_result" locale="en" />

      <PartnerScenarioCard
        partnerId="hk-overseas-admissions"
        placement="en_dse_jupas_partner"
        pageType="en_tool"
        locale="en"
        customHeadline="Dual-Track JUPAS & Overseas University Planning Slot"
        customSummary="Reserved for transparent, licensed education consultancies supporting HKDSE students applying to UGC universities alongside UK, Australian, and North American degrees."
      />

      <EnFaqSection items={faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
    </EnglishShell>
  );
}

import Link from "next/link";
import EnglishShell, { EnAnswerCapsule, EnFaqSection } from "@/components/en/EnglishShell";
import AdSlot from "@/components/ads/AdSlot";
import PartnerScenarioCard from "@/components/monetization/PartnerScenarioCard";
import {
  enBreadcrumbJsonLd,
  enFaqJsonLd,
  enJsonLdGraph,
  enPageMetadata,
} from "@/lib/en-data";
import { SITE_URL } from "@/lib/seo";
import { ORGANIZATION_ID, WEBSITE_ID, serializeJsonLd } from "@/lib/structured-data";

const PATH = "/en/guides/international-schools-hong-kong";

export const metadata = enPageMetadata({
  path: PATH,
  title: "International Schools in Hong Kong (2026/27): Fees, Debentures & IB vs A-Level",
  description:
    "Practical guide for expat and bilingual families comparing Hong Kong ESF, independent international and PIS schools: real Year-1 cash flow, debenture break-even math, and IB/A-Level/AP pathways.",
});

export default function EnInternationalSchoolsGuidePage() {
  const faqs = [
    {
      question: "Does buying a debenture guarantee admission to a Hong Kong international school?",
      answer:
        "No. Debentures, corporate capital notes, and individual capital certificates may grant assessment priority or waitlist priority for eligible applicants, but schools explicitly state that students must still pass language and academic assessments and admission depends on actual seat availability.",
    },
    {
      question: "Is an ESF school cheaper than HKIS, CIS, or Harrow?",
      answer:
        "Yes, on published 2026/27 tuition. Standard ESF primary tuition is HK$145,000/year (plus a one-time HK$38,000 capital levy for new Y1 entrants), compared with HK$231,600/year at HKIS (G1–5), HK$208,964/year at Harrow (Y1–5), and HK$300,300/year at CIS (Y1–6), before annual capital levies or debentures.",
    },
    {
      question: "What happens to the acceptance deposit if our family relocates before term starts?",
      answer:
        "Policies vary strictly by school. Many international schools charge non-refundable acceptance or reservation fees (for example, Harrow charges 10% of annual day-school tuition credited toward the first term). Always check withdrawal notice deadlines in writing before signing.",
    },
  ];

  const schema = enJsonLdGraph([
    {
      "@type": "Article",
      "@id": `${SITE_URL}${PATH}#article`,
      url: `${SITE_URL}${PATH}`,
      headline: "International Schools in Hong Kong (2026/27): Fees, Debentures & Curricula",
      description:
        "Worked Year-1 budgets, debenture break-even math, and IBDP vs A-Level vs AP curriculum guide backed by 2026/27 EDB Fee Certificates.",
      inLanguage: "en",
      dateModified: "2026-12-09",
      author: { "@id": ORGANIZATION_ID },
      publisher: { "@id": ORGANIZATION_ID },
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${SITE_URL}${PATH}#breadcrumb` },
    },
    enBreadcrumbJsonLd(PATH, [
      { name: "HK School Guide (EN)", path: "/en" },
      { name: "Guides", path: "/en#guides" },
      { name: "International Schools in Hong Kong", path: PATH },
    ]),
    enFaqJsonLd(PATH, faqs),
  ]);

  return (
    <EnglishShell
      breadcrumbs={[
        { name: "English Hub", href: "/en" },
        { name: "International Schools Guide (2026/27)" },
      ]}
      tcHref="/blog/hong-kong-international-school-fees-2026-27"
      scHref="/cn/blog/hong-kong-international-school-fees-2026-27"
    >
      <p className="font-mono text-xs uppercase text-[var(--p-secondary)]">
        Guide · Verified 2026-12-09 · Sources: EDB Fee Certificates &amp; School Admissions Pages
      </p>
      <h1 className="mt-2 font-serif text-[clamp(28px,4vw,42px)] font-bold leading-[1.12]">
        International Schools in Hong Kong (2026/27): Fees, Debentures &amp; IB vs A-Level
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--p-secondary)]">
        A headline annual tuition number rarely reflects what a relocating family pays in Year 1. This guide breaks down Hong Kong&rsquo;s three international school tiers, real Year-1 cash-flow examples, debenture break-even math, and senior curriculum choices using verified 2026/27 official schedules.
      </p>

      <EnAnswerCapsule
        title="Key Planning Takeaways"
        bullets={[
          "Worked Year-1 Budgets (tuition + mandatory admission/levy fees, excl. bus/lunch/uniform): ESF Y1 ≈ HK$185,800; ASHK G1 ≈ HK$242,200; HKIS G1 ≈ HK$273,100; SISHK P1 with Individual Debenture ≈ HK$381,800+ upfront.",
          "Break-Even Rule for Short Postings: If relocating for 3–4 years, run the exact annual-vs-lump-sum levy comparison (at ASHK, annual levies cost HK$133,500 over 4 years vs a HK$150,000 non-refundable lump sum — cheaper annually until Year 5).",
          "Same School, Different Curriculum Fees: At AISHK (2026 calendar year), Y11–12 NSW HSC tuition is HK$220,900 while IBDP is HK$265,400 — a HK$44,500 annual spread inside the same campus.",
        ]}
      />

      <article className="mt-8 space-y-8 text-sm leading-7 text-[var(--p-fg)] sm:text-base">
        <section>
          <h2 className="font-serif text-2xl font-bold">
            1. School Categories: ESF vs Independent International vs PIS
          </h2>
          <p className="mt-2 text-[var(--p-secondary)]">
            Hong Kong&rsquo;s Education Bureau (EDB) groups non-local curriculum campuses into three practical tracks for families:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[var(--p-secondary)]">
            <li>
              <strong className="text-[var(--p-fg)]">English Schools Foundation (ESF):</strong> The largest English-medium international network in Hong Kong, running IB PYP in primary and IGCSE plus IBDP/IBCP/BTEC in secondary. Standard Y1–6 tuition is HK$145,000/year; Y7–11 is HK$188,300/year; Y12–13 is HK$174,200/year.
            </li>
            <li>
              <strong className="text-[var(--p-fg)]">Independent International Schools:</strong> Campuses such as CIS, HKIS, GSIS, CDNIS, Harrow, Kellett, SISHK, HKA, and Malvern. Fees span roughly HK$140,000 to HK$359,200/year, typically paired with annual capital levies or debenture options.
            </li>
            <li>
              <strong className="text-[var(--p-fg)]">Private Independent Schools (PIS):</strong> Includes ESF Discovery College (Y1–6 HK$169,900), ESF Renaissance College (Y1–6 HK$154,200), and Yew Chung International School Secondary (Y7–11 HK$266,150), with separate levy structures from standard ESF schools.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-bold">
            2. Real First-Year Cash Flow Benchmarks (2026/27)
          </h2>
          <p className="mt-2 text-[var(--p-secondary)]">
            Assume a brand-new student enrolling full-year with no corporate sponsorship or scholarship, excluding transport, meals, uniforms, and optional trips:
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-black/15 dark:border-white/15">
            <table className="w-full min-w-[660px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-black/15 bg-stone-50 dark:border-white/15 dark:bg-white/5">
                  <th className="px-4 py-3 font-semibold">Entry Scenario</th>
                  <th className="px-4 py-3 font-semibold">Tuition + Year-1 Mandatory Fees</th>
                  <th className="px-4 py-3 font-semibold">Year-1 Total</th>
                  <th className="px-4 py-3 font-semibold">Illustrative Year-2</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-black/10 dark:border-white/10">
                  <td className="px-4 py-3 font-medium">
                    <a href="https://www.esf.edu.hk/school-fees/" target="_blank" rel="noopener noreferrer" className="underline">
                      ESF Primary (Y1)
                    </a>
                  </td>
                  <td className="px-4 py-3 text-[var(--p-secondary)]">HK$145,000 tuition + HK$2,800 app + HK$38,000 one-time levy</td>
                  <td className="px-4 py-3 font-mono font-semibold">HK$185,800</td>
                  <td className="px-4 py-3 font-mono">HK$145,000</td>
                </tr>
                <tr className="border-b border-black/10 dark:border-white/10">
                  <td className="px-4 py-3 font-medium">
                    <a href="https://www.ashk.edu.hk/admissions/tuition-and-fees" target="_blank" rel="noopener noreferrer" className="underline">
                      ASHK Tai Po (G1)
                    </a>
                  </td>
                  <td className="px-4 py-3 text-[var(--p-secondary)]">HK$196,300 tuition + HK$900 app + HK$45,000 Year-1 levy</td>
                  <td className="px-4 py-3 font-mono font-semibold">HK$242,200</td>
                  <td className="px-4 py-3 font-mono">HK$225,800</td>
                </tr>
                <tr className="border-b border-black/10 dark:border-white/10">
                  <td className="px-4 py-3 font-medium">
                    <a href="https://www.hkis.edu.hk/admissions/tuition-fees" target="_blank" rel="noopener noreferrer" className="underline">
                      HKIS (G1)
                    </a>
                  </td>
                  <td className="px-4 py-3 text-[var(--p-secondary)]">HK$231,600 tuition + HK$2,000 app + HK$15,000 entry + HK$24,500 levy</td>
                  <td className="px-4 py-3 font-mono font-semibold">HK$273,100</td>
                  <td className="px-4 py-3 font-mono">HK$256,100</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium">
                    <a href="https://www.singapore.edu.hk/finance-matters/" target="_blank" rel="noopener noreferrer" className="underline">
                      SISHK (P1, non-SG, debenture)
                    </a>
                  </td>
                  <td className="px-4 py-3 text-[var(--p-secondary)]">HK$166,000 tuition + HK$2,800 app + HK$13,000 entry + HK$200,000 refundable debenture (+ levy)</td>
                  <td className="px-4 py-3 font-mono font-semibold">HK$381,800+</td>
                  <td className="px-4 py-3 font-mono">HK$166,000+</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-[var(--p-secondary)]">
            Note: SISHK&rsquo;s fee page listed 2026/27 tuition alongside a 2025/26-labeled capital levy at verification time, so confirm the current levy in writing before budgeting.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-bold">
            3. Debentures &amp; Capital Levies: Break-Even Math for Relocations
          </h2>
          <p className="mt-2 text-[var(--p-secondary)]">
            Always distinguish between <strong className="text-[var(--p-fg)]">non-refundable levies</strong> and <strong className="text-[var(--p-fg)]">refundable debentures</strong>. For example, at American School Hong Kong (ASHK), families choosing the annual levy pay HK$45,000 in Year 1 and HK$29,500 thereafter — totalling HK$133,500 over four years vs the one-time HK$150,000 non-refundable option (saving HK$16,500 if leaving within four years; only by Year 5 does the one-time payment cost less, assuming flat rates). Meanwhile, SISHK&rsquo;s HK$200,000 personal debenture (HK$120,000 for Singapore passport holders) requires upfront liquidity but is redeemable six months after withdrawal subject to terms.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-bold">
            4. Senior Curricula: IBDP vs A-Level vs AP, OSSD &amp; HSC
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[var(--p-secondary)]">
            <li>
              <strong className="text-[var(--p-fg)]">IBDP (broad six-subject framework):</strong> Offered by CIS, GSIS (English stream), CDNIS, Malvern, HKA, SISHK, FIS (International stream), YCIS Secondary, NAIS, and ESF secondary schools.
            </li>
            <li>
              <strong className="text-[var(--p-fg)]">GCE A-Level (deep 3–4 subject focus):</strong> Flagship British options include Harrow Hong Kong, Kellett School, NAIS, and Sear Rogers.
            </li>
            <li>
              <strong className="text-[var(--p-fg)]">US AP &amp; Diploma:</strong> Offered by HKIS, AIS (Kowloon Tong), and CAIS (alongside Alberta curriculum).
            </li>
            <li>
              <strong className="text-[var(--p-fg)]">Regional Streams:</strong> AISHK offers both Australian NSW HSC (HK$220,900 in 2026) and IBDP (HK$265,400); DSC and CDNIS offer Ontario OSSD; FIS offers the French Baccalauréat; GSIS German stream offers the DIA.
            </li>
          </ul>
          <p className="mt-3">
            Compare all 52 verified fee schedules side by side in our{" "}
            <Link href="/en/datasets/international-school-fees-2026" className="font-semibold underline underline-offset-4">
              2026/27 International School Fees Open Dataset →
            </Link>
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-bold">
            5. Due-Diligence Checklist Before Accepting an Offer
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[var(--p-secondary)]">
            <li>Circle the exact acceptance deposit, whether it offsets Term 1 tuition, and what is forfeited upon withdrawal.</li>
            <li>Confirm the written withdrawal notice deadline (especially if your employer transfer date is uncertain).</li>
            <li>Separate employer-reimbursable tuition from non-reimbursable capital levies, refundable debentures, buses, and exam fees.</li>
            <li>Verify senior-stream subject availability and campus assignment (multi-campus schools often split primary and IBDP locations).</li>
          </ol>
        </section>
      </article>

      <AdSlot placement="blog_after_article" locale="en" />

      <PartnerScenarioCard
        partnerId="hk-overseas-admissions"
        placement="en_intl_guide_partner"
        pageType="en_guide"
        locale="en"
        customHeadline="IB / A-Level / Overseas Admissions Planning Slot"
        customSummary="Reserved for transparent, licensed education consultancies supporting families transitioning between Hong Kong international schools, UK boarding, and global universities."
      />

      <EnFaqSection items={faqs} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
    </EnglishShell>
  );
}

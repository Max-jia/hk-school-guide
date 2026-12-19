import PartnerLink from "@/components/monetization/PartnerLink";
import { getPartnerById, type PartnerCategory } from "@/lib/partners";
import type { Locale } from "@/lib/locale";

const CATEGORY_LABELS: Record<PartnerCategory, { tc: string; sc: string; en: string }> = {
  education_finance: {
    tc: "教育金融／保障",
    sc: "教育金融／保障",
    en: "Education Finance & Protection",
  },
  tutoring: {
    tc: "補習／面試準備",
    sc: "补习／面试准备",
    en: "Tutoring & Interview Prep",
  },
  relocation: {
    tc: "名校網租買房／安家",
    sc: "名校网租买房／安家",
    en: "School-Net Relocation & Housing",
  },
  study_abroad: {
    tc: "海外升學／寄宿規劃",
    sc: "海外升学／寄宿规划",
    en: "Overseas Admissions & Boarding",
  },
};

const UI_COPY = {
  tc: {
    badge: "贊助合作席位",
    inquiryCta: "查看合作方案或機構查詢 →",
    activeCta: "了解合規合作詳情 →",
    firewall:
      "編輯獨立防火牆：所有學校官方數據與評級均獨立整理，絕不受商業合作影響。",
  },
  sc: {
    badge: "赞助合作席位",
    inquiryCta: "查看合作方案或机构查询 →",
    activeCta: "了解合规合作详情 →",
    firewall:
      "编辑独立防火墙：所有学校官方数据与评级均独立整理，绝不受商业合作影响。",
  },
  en: {
    badge: "Sponsored Partner Slot",
    inquiryCta: "Partner Inquiry / Details →",
    activeCta: "Explore Partner Offer →",
    firewall:
      "Editorial Firewall: School facts, fees and ratings remain strictly independent from commercial sponsorships.",
  },
};

export default function PartnerScenarioCard({
  partnerId,
  placement,
  pageType,
  locale = "tc",
  customHeadline,
  customSummary,
}: {
  partnerId: string;
  placement: string;
  pageType: string;
  locale?: Locale | "en";
  customHeadline?: string;
  customSummary?: string;
}) {
  const partner = getPartnerById(partnerId);
  if (!partner) return null;

  const ui = UI_COPY[locale];
  const categoryLabel = CATEGORY_LABELS[partner.category][locale];
  const linkLocale: Locale = locale === "sc" ? "sc" : "tc";
  const ctaText = partner.status === "active" ? ui.activeCta : ui.inquiryCta;
  const headline = customHeadline ?? partner.name;
  const summary = customSummary ?? partner.summary;

  return (
    <aside
      aria-label={`${ui.badge}: ${categoryLabel}`}
      data-partner-card={partnerId}
      className="my-8 rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-[var(--p-secondary)]">
          {categoryLabel}
        </span>
        <span className="rounded-full border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--p-secondary)]">
          {ui.badge}
        </span>
      </div>
      <h3 className="m-0 mt-2 font-serif text-lg font-bold text-[var(--p-fg)]">
        {headline}
      </h3>
      <p className="m-0 mt-2 text-sm leading-6 text-[var(--p-secondary)]">
        {summary}
      </p>
      <div className="mt-4">
        <PartnerLink
          partnerId={partner.id}
          category={partner.category}
          placement={placement}
          pageType={pageType}
          locale={linkLocale}
          className="inline-flex min-h-10 items-center rounded-lg border border-[var(--p-fg)] px-4 py-2 text-sm font-semibold text-[var(--p-fg)] no-underline hover:bg-[var(--p-gray-100)]"
        >
          {ctaText}
        </PartnerLink>
      </div>
      <p className="m-0 mt-3 text-xs leading-5 text-[var(--p-secondary)]">
        {ui.firewall}
      </p>
    </aside>
  );
}

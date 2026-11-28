import { L, type Locale } from "@/lib/i18n";
import { schoolDecisionForReport } from "@/lib/school-decision-facts";

export default function SchoolDecisionSummary({ slug, locale }: { slug: string; locale: Locale }) {
  const school = schoolDecisionForReport(slug);
  if (!school) return null;

  return (
    <>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[var(--p-fg)]">{L(school.advice, locale)}</p>
      <dl className="my-4 grid gap-x-5 gap-y-3 rounded-lg bg-[#eaf2ed] px-4 py-3 text-sm text-[#20493f] md:grid-cols-3">
        <div>
          <dt className="font-bold">{L("申請安排", locale)}</dt>
          <dd className="m-0 mt-1">{L(school.admission, locale)}</dd>
        </div>
        <div>
          <dt className="font-bold">{L("學費", locale)}</dt>
          <dd className="m-0 mt-1">
            {L(school.fee, locale)}{" "}
            <a className="inline-flex min-h-8 items-center underline" href={school.feeSource}>{L("教育局資料", locale)}</a>
          </dd>
        </div>
        <div>
          <dt className="font-bold">{L("升小銜接", locale)}</dt>
          <dd className="m-0 mt-1">{L(school.pathway, locale)}</dd>
        </div>
      </dl>
    </>
  );
}

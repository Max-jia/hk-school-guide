import { L, localeHref, type Locale } from "@/lib/i18n";
import { lists, schools } from "@/lib/school-lists";
import secondary from "@/content/selection-secondary.json";
import events from "@/content/selection-events.json";
import meta from "@/content/report-meta.json";
import { schoolDecisionForReport } from "@/lib/school-decision-facts";

// Always use explicit report keys. Names alone can refer to a different campus or stage.
const ps = new Map([...schools.values()].filter((p) => p.report).map((p) => [p.report, p]));
const ss = new Map(secondary.filter((s) => s.report).map((s) => [s.report, s]));
const summaries = new Map(
  [...meta.KG_REPORTS, ...meta.PS_REPORTS, ...meta.SS_REPORTS].map((s) => [s.c, s.h]),
);

export default function ReportSelectionFacts({ slug, locale }: { slug: string; locale: Locale }) {
  if (schoolDecisionForReport(slug)) return null;
  const primary = ps.get(slug),
    middle = ss.get(slug);
  const brief = summaries.get(slug);
  const district = middle && lists.find((g) => g.ss && g.district === middle.district);
  const event = middle && events.filter((e) => e.school === middle.name);
  const detail = primary
    ? [
        primary.net ? primary.net + "校網" : primary.kind,
        "一般上午" + primary.start + "上學",
        primary.route || "2026概覽未列一條龍、直屬或聯繫中學",
      ].join(" · ")
    : middle
      ? [
          middle.kind + middle.sex + "校",
          middle.classes ? "2026/27中一" + middle.classes + "班" : "",
          ...(event || []).map((e) => e.what + " " + e.start),
        ]
          .filter(Boolean)
          .join(" · ")
      : brief && !/評級|评级|[A-S][+＋]?級|[A-S][+＋]?级/.test(brief)
        ? brief
        : "";
  const list = primary?.net
    ? "/lists/primary-net-" + primary.net
    : district && middle
      ? "/lists/" + district.slug + "#s" + middle.id
      : "";
  return (
    <div className="my-3 border-l-4 border-[#21604e] pl-3 text-sm leading-relaxed" data-selection-summary="">
      {detail && <p>{L(detail, locale)}</p>}
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
        {list && (
          <a className="underline" href={localeHref(list, locale)}>
            {L(primary ? "同網課節及測考" : "分科語言與升學資料", locale)}
          </a>
        )}
        <a
          className="underline"
          href={localeHref("/tools/admissions-calendar-2027" + (event?.length ? "#interviews" : ""), locale)}
        >
          {L("報名、插班及面試日曆", locale)}
        </a>
      </div>
    </div>
  );
}

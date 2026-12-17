import { L, localeHref, type Locale } from "@/lib/i18n";
import { schoolDecisionForReport } from "@/lib/school-decision-facts";
import { getReportTldr } from "@/lib/report-tldr";

export default function ReportSelectionFacts({
  slug,
  locale,
}: {
  slug: string;
  locale: Locale;
}) {
  if (schoolDecisionForReport(slug)) return null;
  const tldr = getReportTldr(slug, locale);
  if (!tldr) return null;

  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const href = (url: string) =>
    url.startsWith("/") ? localeHref(url, locale) : url;

  return (
    <section
      aria-label={t("10 秒速查 · 官方資料核對")}
      data-selection-summary=""
      className="my-4 rounded-2xl border-2 border-[#21604e]/35 bg-[#f8faf7] p-4 text-sm leading-relaxed text-[#142420] sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#21604e]/20 pb-2.5">
        <strong className="font-serif text-base font-bold text-[#154538]">
          {tldr.badge}
        </strong>
        <span className="text-xs text-[#455a53]">
          {t("資料核對自教育局及校方公告")}
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tldr.cells.map((cell) => (
          <div
            key={cell.label}
            className="rounded-xl border border-[#d6e0dc] bg-white p-3"
          >
            <dt className="text-xs font-semibold text-[#455a53]">
              {cell.label}
            </dt>
            <dd className="mt-1 font-semibold text-[#142420]">{cell.value}</dd>
            {cell.sub && (
              <dd className="mt-1 text-xs text-[#455a53]">{cell.sub}</dd>
            )}
            {cell.href && cell.hrefLabel && (
              <dd className="mt-1.5 text-xs">
                <a
                  className="font-semibold text-[#503683] underline underline-offset-4"
                  href={href(cell.href)}
                >
                  {cell.hrefLabel}
                </a>
              </dd>
            )}
          </div>
        ))}
      </dl>

      {tldr.takeaway && (
        <p className="mt-3 rounded-lg bg-[#eef4f1] px-3 py-2 text-xs leading-relaxed text-[#18382f]">
          <strong>{t("一句話重點：")}</strong>
          {tldr.takeaway}
        </p>
      )}

      <div className="report-screen-only mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#21604e]/15 pt-2.5 text-xs">
        {tldr.actions.map((act) => (
          <a
            key={act.href + act.label}
            className="font-semibold text-[#154538] underline underline-offset-4"
            href={href(act.href)}
          >
            {act.label} →
          </a>
        ))}
      </div>
    </section>
  );
}

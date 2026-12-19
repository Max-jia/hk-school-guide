"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import type {
  InternationalCurriculum,
  InternationalFeeStatus,
  InternationalRegion,
} from "@/lib/international-schools";

export type IntlSchoolView = {
  id: string;
  name: string;
  nameEn: string;
  region: InternationalRegion;
  curricula: InternationalCurriculum[];
  curriculum: string;
  curriculumEn: string;
  levyNote: string;
  hasDebenture: boolean;
  hasCapitalLevy: boolean;
  address: string;
  feeStatus: InternationalFeeStatus;
  minFee: number;
  maxFee: number;
  grades: { grade: string; fee: number }[];
  feeCertificateUrl: string;
  schoolFeesUrl: string;
  reportSlugs: string[];
};

type RegionFilter = "all" | InternationalRegion;
type CurriculumFilter = "all" | "IB" | "A-Level" | "AP" | "British" | "American" | "CA_AU" | "Other";
type BudgetFilter = "all" | "under160" | "160to220" | "over220";
type SortMode = "min_asc" | "min_desc" | "max_desc";

export type IntlFeesLabels = {
  searchPlaceholder: string;
  regionAll: string;
  regionLabels: Record<InternationalRegion, string>;
  curriculumLabel: string;
  curricula: Record<CurriculumFilter, string>;
  budgetLabel: string;
  budgets: Record<BudgetFilter, string>;
  sortLabel: string;
  sorts: Record<SortMode, string>;
  onlyWithReport: string;
  reset: string;
  resultPrefix: string;
  resultSuffix: string;
  compareTitle: string;
  compareHint: string;
  compareClear: string;
  compareRowTuition: string;
  compareRowSixYr: string;
  compareRowSixYrNote: string;
  compareRowCurriculum: string;
  compareRowLevy: string;
  compareRowSources: string;
  compareAdd: string;
  compareAdded: string;
  compareMaxAlert: string;
  badgePrevCert: string;
  badgeCalendar: string;
  badgeDebenture: string;
  badgeLevy: string;
  badgeReport: string;
  annualUnit: string;
  gradesHeading: string;
  levyHeading: string;
  certLink: string;
  schoolFeeLink: string;
  reportLinkPrefix: string;
  emptyState: string;
};

const REGION_ORDER: RegionFilter[] = ["all", "hk_island", "kowloon", "new_territories", "esf"];
const CURRICULUM_ORDER: CurriculumFilter[] = [
  "all",
  "IB",
  "A-Level",
  "AP",
  "British",
  "American",
  "CA_AU",
  "Other",
];
const BUDGET_ORDER: BudgetFilter[] = ["all", "under160", "160to220", "over220"];

function formatHkd(value: number): string {
  return `HK$${value.toLocaleString("en-US")}`;
}

function matchesCurriculum(curricula: InternationalCurriculum[], filter: CurriculumFilter): boolean {
  if (filter === "all") return true;
  if (filter === "CA_AU") return curricula.includes("Canadian") || curricula.includes("Australian");
  if (filter === "Other") {
    return (
      curricula.includes("French") ||
      curricula.includes("German") ||
      curricula.includes("Japanese") ||
      curricula.includes("Korean") ||
      curricula.includes("Montessori") ||
      curricula.includes("SEN")
    );
  }
  return curricula.includes(filter);
}

function matchesBudget(school: IntlSchoolView, filter: BudgetFilter): boolean {
  if (filter === "all") return true;
  if (filter === "under160") return school.minFee < 160000;
  if (filter === "160to220") return school.minFee >= 160000 && school.minFee <= 220000;
  return school.minFee > 220000;
}

export default function InternationalSchoolFeesClient({
  schools,
  locale,
  labels,
}: {
  schools: IntlSchoolView[];
  locale: Locale;
  labels: IntlFeesLabels;
}) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<RegionFilter>("all");
  const [curriculum, setCurriculum] = useState<CurriculumFilter>("all");
  const [budget, setBudget] = useState<BudgetFilter>("all");
  const [sort, setSort] = useState<SortMode>("min_asc");
  const [onlyReport, setOnlyReport] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [maxWarn, setMaxWarn] = useState(false);

  const prefix = locale === "sc" ? "/cn" : "";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = schools.filter((s) => {
      if (region !== "all" && s.region !== region) return false;
      if (!matchesCurriculum(s.curricula, curriculum)) return false;
      if (!matchesBudget(s, budget)) return false;
      if (onlyReport && s.reportSlugs.length === 0) return false;
      if (q) {
        const hay = `${s.name} ${s.nameEn} ${s.address} ${s.curriculumEn} ${s.curriculum}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === "min_desc") return b.minFee - a.minFee;
      if (sort === "max_desc") return b.maxFee - a.maxFee;
      return a.minFee - b.minFee;
    });
  }, [schools, query, region, curriculum, budget, onlyReport, sort]);

  const compareSchools = useMemo(
    () =>
      compareIds
        .map((id) => schools.find((s) => s.id === id))
        .filter((s): s is IntlSchoolView => Boolean(s)),
    [compareIds, schools],
  );

  function toggleCompare(id: string) {
    setMaxWarn(false);
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) {
        setMaxWarn(true);
        return prev;
      }
      return [...prev, id];
    });
  }

  function resetFilters() {
    setQuery("");
    setRegion("all");
    setCurriculum("all");
    setBudget("all");
    setSort("min_asc");
    setOnlyReport(false);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-card)] p-4 sm:p-6 space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-6">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.searchPlaceholder}
              className="min-h-11 w-full rounded-lg border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-3.5 py-2 text-sm text-[var(--p-fg)] outline-none focus:border-[var(--p-fg)]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              aria-label={labels.budgetLabel}
              value={budget}
              onChange={(e) => setBudget(e.target.value as BudgetFilter)}
              className="min-h-11 w-full rounded-lg border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-3 py-2 text-sm text-[var(--p-fg)]"
            >
              {BUDGET_ORDER.map((key) => (
                <option key={key} value={key}>
                  {labels.budgets[key]}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              aria-label={labels.sortLabel}
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="min-h-11 w-full rounded-lg border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-3 py-2 text-sm text-[var(--p-fg)]"
            >
              {(["min_asc", "min_desc", "max_desc"] as SortMode[]).map((key) => (
                <option key={key} value={key}>
                  {labels.sorts[key]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {REGION_ORDER.map((key) => {
            const active = region === key;
            const text = key === "all" ? labels.regionAll : labels.regionLabels[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setRegion(key)}
                className={`min-h-9 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold sm:text-sm ${
                  active
                    ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]"
                    : "border-[var(--p-gray-300)] bg-[var(--p-bg)] text-[var(--p-fg)] hover:border-[var(--p-fg)]"
                }`}
              >
                {text}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold text-[var(--p-secondary)]">
            {labels.curriculumLabel}
          </span>
          {CURRICULUM_ORDER.map((key) => {
            const active = curriculum === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setCurriculum(key)}
                className={`min-h-8 cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium ${
                  active
                    ? "border-[var(--p-purple)] bg-[var(--p-purple)] text-white"
                    : "border-[var(--p-gray-300)] bg-[var(--p-bg)] text-[var(--p-fg)] hover:border-[var(--p-purple)]"
                }`}
              >
                {labels.curricula[key]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--p-gray-200)] pt-3 text-sm">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={onlyReport}
              onChange={(e) => setOnlyReport(e.target.checked)}
              className="h-4 w-4"
            />
            <span>{labels.onlyWithReport}</span>
          </label>
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-[var(--p-secondary)]">
              {labels.resultPrefix} {filtered.length} {labels.resultSuffix}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="cursor-pointer text-xs font-semibold underline underline-offset-4"
            >
              {labels.reset}
            </button>
          </div>
        </div>
      </section>

      {maxWarn && (
        <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900">
          {labels.compareMaxAlert}
        </p>
      )}

      {compareSchools.length > 0 && (
        <section className="rounded-2xl border-2 border-[var(--p-purple)] bg-[var(--p-bg)] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="m-0 font-serif text-lg font-bold">
                {labels.compareTitle} ({compareSchools.length}/3)
              </h2>
              <p className="m-0 mt-1 text-xs text-[var(--p-secondary)]">
                {labels.compareHint}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCompareIds([]);
                setMaxWarn(false);
              }}
              className="cursor-pointer text-xs font-semibold underline underline-offset-4"
            >
              {labels.compareClear}
            </button>
          </div>
          {compareSchools.length >= 2 && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--p-gray-300)]">
                    <th className="py-2 pr-3 font-medium text-[var(--p-secondary)]">—</th>
                    {compareSchools.map((s) => (
                      <th key={s.id} className="py-2 pr-3 font-serif font-bold">
                        {s.name}
                        <span className="mt-0.5 block font-sans text-[11px] font-normal text-[var(--p-secondary)]">
                          {s.nameEn}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[var(--p-gray-200)]">
                    <td className="py-2.5 pr-3 font-semibold">{labels.compareRowTuition}</td>
                    {compareSchools.map((s) => (
                      <td key={s.id} className="py-2.5 pr-3 font-mono font-semibold">
                        {s.minFee === s.maxFee
                          ? formatHkd(s.minFee)
                          : `${formatHkd(s.minFee)} – ${formatHkd(s.maxFee)}`}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-[var(--p-gray-200)]">
                    <td className="py-2.5 pr-3 font-semibold">
                      {labels.compareRowSixYr}
                      <span className="mt-0.5 block text-[11px] font-normal text-[var(--p-secondary)]">
                        {labels.compareRowSixYrNote}
                      </span>
                    </td>
                    {compareSchools.map((s) => (
                      <td key={s.id} className="py-2.5 pr-3 font-mono">
                        {s.minFee === s.maxFee
                          ? formatHkd(s.minFee * 6)
                          : `${formatHkd(s.minFee * 6)} – ${formatHkd(s.maxFee * 6)}`}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-[var(--p-gray-200)]">
                    <td className="py-2.5 pr-3 font-semibold">{labels.compareRowCurriculum}</td>
                    {compareSchools.map((s) => (
                      <td key={s.id} className="py-2.5 pr-3 text-[var(--p-secondary)]">
                        {s.curriculum}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-[var(--p-gray-200)]">
                    <td className="py-2.5 pr-3 font-semibold">{labels.compareRowLevy}</td>
                    {compareSchools.map((s) => (
                      <td key={s.id} className="py-2.5 pr-3 text-[var(--p-secondary)]">
                        {s.levyNote || "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold">{labels.compareRowSources}</td>
                    {compareSchools.map((s) => (
                      <td key={s.id} className="py-2.5 pr-3">
                        <div className="flex flex-col gap-1">
                          <a href={s.feeCertificateUrl} target="_blank" rel="noopener noreferrer" className="underline">
                            {labels.certLink}
                          </a>
                          <a href={s.schoolFeesUrl} target="_blank" rel="noopener noreferrer" className="underline">
                            {labels.schoolFeeLink}
                          </a>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-[var(--p-gray-300)] p-6 text-center text-sm text-[var(--p-secondary)]">
          {labels.emptyState}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((s) => {
            const selected = compareIds.includes(s.id);
            return (
              <article
                key={s.id}
                className="flex flex-col rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                      <span className="rounded-full bg-[var(--p-gray-100)] px-2.5 py-0.5 text-[var(--p-secondary)]">
                        {labels.regionLabels[s.region]}
                      </span>
                      {s.feeStatus === "previous_cert" && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900">
                          {labels.badgePrevCert}
                        </span>
                      )}
                      {s.feeStatus === "2026_calendar" && (
                        <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-sky-900">
                          {labels.badgeCalendar}
                        </span>
                      )}
                      {s.hasDebenture && (
                        <span className="rounded-full border border-[var(--p-gray-300)] px-2 py-0.5">
                          {labels.badgeDebenture}
                        </span>
                      )}
                      {s.hasCapitalLevy && (
                        <span className="rounded-full border border-[var(--p-gray-300)] px-2 py-0.5">
                          {labels.badgeLevy}
                        </span>
                      )}
                      {s.reportSlugs.length > 0 && (
                        <span className="rounded-full border border-[var(--p-purple)] px-2 py-0.5">
                          {labels.badgeReport}
                        </span>
                      )}
                    </div>
                    <h3 className="m-0 mt-2 font-serif text-lg font-bold leading-snug">
                      <a
                        href={`${locale === "sc" ? "/cn" : ""}/international-schools/${s.id}`}
                        className="text-[var(--p-fg)] no-underline hover:underline underline-offset-4"
                      >
                        {s.name}
                      </a>
                    </h3>
                    <p className="m-0 mt-0.5 text-xs text-[var(--p-secondary)]">{s.nameEn}</p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleCompare(s.id)}
                    className={`min-h-9 shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      selected
                        ? "border-[var(--p-purple)] bg-[var(--p-purple)] text-white"
                        : "border-[var(--p-gray-300)] bg-[var(--p-card)] text-[var(--p-fg)] hover:border-[var(--p-fg)]"
                    }`}
                  >
                    {selected ? labels.compareAdded : labels.compareAdd}
                  </button>
                </div>

                <p className="m-0 mt-3 font-mono text-lg font-bold text-[var(--p-fg)]">
                  {s.minFee === s.maxFee
                    ? formatHkd(s.minFee)
                    : `${formatHkd(s.minFee)} – ${formatHkd(s.maxFee)}`}
                  <span className="ml-1.5 font-sans text-xs font-normal text-[var(--p-secondary)]">
                    {labels.annualUnit}
                  </span>
                </p>

                <p className="m-0 mt-2 text-xs leading-5 text-[var(--p-secondary)]">{s.curriculum}</p>
                {s.address && (
                  <p className="m-0 mt-1 text-xs text-[var(--p-secondary)]">{s.address}</p>
                )}

                <div className="mt-3 rounded-lg bg-[var(--p-gray-100)] p-3 text-xs">
                  <p className="m-0 font-semibold text-[var(--p-fg)]">{labels.gradesHeading}</p>
                  <ul className="m-0 mt-1.5 list-none space-y-1 p-0">
                    {s.grades.map((g) => (
                      <li key={`${s.id}-${g.grade}`} className="flex justify-between gap-2">
                        <span className="text-[var(--p-secondary)]">{g.grade}</span>
                        <span className="shrink-0 font-mono font-semibold">
                          {formatHkd(g.fee)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {s.levyNote && (
                  <p className="m-0 mt-3 text-xs leading-5 text-[var(--p-secondary)]">
                    <strong className="text-[var(--p-fg)]">{labels.levyHeading}</strong>
                    {s.levyNote}
                  </p>
                )}

                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[var(--p-gray-200)] pt-3 text-xs font-semibold">
                  <a
                    href={s.feeCertificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    {labels.certLink}
                  </a>
                  <a
                    href={s.schoolFeesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    {labels.schoolFeeLink}
                  </a>
                  {s.reportSlugs.map((slug) => (
                    <a
                      key={slug}
                      href={`${prefix}/reports/${slug}`}
                      className="underline underline-offset-4 decoration-[var(--p-purple)]"
                    >
                      {labels.reportLinkPrefix}（{slug.includes("secondary") ? (locale === "sc" ? "中学部" : "中學部") : (locale === "sc" ? "小学部" : "小學部")}）→
                    </a>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

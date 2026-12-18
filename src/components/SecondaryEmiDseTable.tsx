"use client";

import React, { useMemo, useRef, useState } from "react";
import { localeHref, type Locale } from "@/lib/i18n";

export type DistrictTransparencyRow = {
  slug: string;
  zh: string;
  zhLabel: string;
  total: number;
  s1Classes: number;
  dssCount: number;
  govCount: number;
  aidedCount: number;
  emiMath: number;
  emiMathPct: number;
  mixMath: number;
  cmiMath: number;
  emiOrMixPct: number;
  hasExam: number;
  degreeEnrolled: number;
  degreeEnrolledPct: number;
  pending: number;
  districtArticleSlug: string;
};

export type SecondaryTransparencyRow = {
  id: number;
  nameTc: string;
  nameLabel: string;
  searchKey: string;
  slug: string;
  districtSlug: string;
  districtLabel: string;
  kindRaw: string;
  kindLabel: string;
  sexLabel: string;
  classes: number;
  moiTier: "emi" | "mix" | "cmi";
  moiLabel: string;
  enSubjectsLabel: string;
  mixNoteLabel: string;
  isDpParticipating: boolean;
  dpLabel: string;
  centralLabel: string;
  outcomeScopeRaw: string;
  outcomeScopeLabel: string;
  cohortLabel: string;
  reportSlug: string;
  primaryRefUrl: string;
  primaryRefLabel: string;
  resultSummaryLabel: string;
};

export type SecondaryEmiDseLabels = {
  districtsHeading: string;
  districtsSub: string;
  sortLabel: string;
  sortEmi: string;
  sortTotal: string;
  sortDegree: string;
  sortClasses: string;
  colDistrict: string;
  colSchoolsClasses: string;
  colDss: string;
  colEmiMath: string;
  colMixMath: string;
  colDegreeEnrolled: string;
  colPending: string;
  filterDistrictBtn: string;
  guideLinkText: string;
  classesUnit: string;
  schoolsUnit: string;
  schoolsHeading: string;
  searchPlaceholder: string;
  allDistricts: string;
  allKinds: string;
  kindOptions: { value: string; label: string }[];
  allMoi: string;
  moiOptions: { value: "emi" | "mix" | "cmi"; label: string }[];
  allScopes: string;
  scopeFilterOptions: { value: string; label: string }[];
  onlyDpLabel: string;
  resetBtn: string;
  showingPrefix: string;
  showingMid: string;
  showingSuffix: string;
  emptyState: string;
  reportBadge: string;
  officialSourceBadge: string;
  matcherLinkText: string;
  enSubjectsPrefix: string;
  mixNotePrefix: string;
  cohortPrefix: string;
  clearDistrictFilter: string;
};

type SortKey = "emi" | "total" | "degree" | "classes";

const PAGE_SIZE = 24;

export default function SecondaryEmiDseTable({
  districts,
  initialSchools,
  totalSchools,
  schoolsDataUrl,
  locale,
  labels,
}: {
  districts: DistrictTransparencyRow[];
  initialSchools: SecondaryTransparencyRow[];
  totalSchools: number;
  schoolsDataUrl: string;
  locale: Locale;
  labels: SecondaryEmiDseLabels;
}) {
  const [allSchools, setAllSchools] = useState<SecondaryTransparencyRow[] | null>(null);
  const [loadingAll, setLoadingAll] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const fetchPromiseRef = useRef<Promise<void> | null>(null);

  const [sortBy, setSortBy] = useState<SortKey>("emi");
  const [search, setSearch] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("all");
  const [selectedKind, setSelectedKind] = useState("all");
  const [selectedMoi, setSelectedMoi] = useState("all");
  const [selectedScope, setSelectedScope] = useState("all");
  const [onlyDp, setOnlyDp] = useState(false);

  const ensureAllSchools = () => {
    if (allSchools) return;
    if (!fetchPromiseRef.current) {
      setLoadingAll(true);
      fetchPromiseRef.current = fetch(schoolsDataUrl, { cache: "force-cache" })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<SecondaryTransparencyRow[]>;
        })
        .then((rows) => {
          setAllSchools(rows);
        })
        .catch(() => {
          fetchPromiseRef.current = null;
        })
        .finally(() => {
          setLoadingAll(false);
        });
    }
  };

  const schools = allSchools ?? initialSchools;

  const sortedDistricts = useMemo(() => {
    const arr = [...districts];
    arr.sort((a, b) => {
      if (sortBy === "emi") return b.emiMathPct - a.emiMathPct || b.total - a.total;
      if (sortBy === "total") return b.total - a.total || b.emiMathPct - a.emiMathPct;
      if (sortBy === "degree")
        return b.degreeEnrolled - a.degreeEnrolled || b.degreeEnrolledPct - a.degreeEnrolledPct;
      return b.s1Classes - a.s1Classes || b.total - a.total;
    });
    return arr;
  }, [districts, sortBy]);

  const isFiltered =
    search.trim().length > 0 ||
    selectedDistrict !== "all" ||
    selectedKind !== "all" ||
    selectedMoi !== "all" ||
    selectedScope !== "all" ||
    onlyDp;

  const filteredSchools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schools.filter((s) => {
      if (selectedDistrict !== "all" && s.districtSlug !== selectedDistrict) return false;
      if (selectedKind !== "all" && s.kindRaw !== selectedKind) return false;
      if (selectedMoi !== "all" && s.moiTier !== selectedMoi) return false;
      if (selectedScope === "degree-only" && s.outcomeScopeRaw !== "學士入讀人數或比例")
        return false;
      if (selectedScope === "pending-only" && s.outcomeScopeRaw !== "尚待補證")
        return false;
      if (selectedScope === "has-exam" && s.outcomeScopeRaw === "尚待補證") return false;
      if (onlyDp && !s.isDpParticipating) return false;
      if (q && !s.searchKey.includes(q)) return false;
      return true;
    });
  }, [schools, search, selectedDistrict, selectedKind, selectedMoi, selectedScope, onlyDp]);

  const visibleSchools = useMemo(
    () => filteredSchools.slice(0, visibleLimit),
    [filteredSchools, visibleLimit],
  );
  const displayMatchedTotal = !allSchools && !isFiltered ? totalSchools : filteredSchools.length;

  const handleSelectDistrictFromTable = (slug: string) => {
    ensureAllSchools();
    setSelectedDistrict(slug);
    setVisibleLimit(PAGE_SIZE);
    const target = document.getElementById("schools");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetAll = () => {
    setSearch("");
    setSelectedDistrict("all");
    setSelectedKind("all");
    setSelectedMoi("all");
    setSelectedScope("all");
    setOnlyDp(false);
    setVisibleLimit(PAGE_SIZE);
  };

  const linkCls = "underline underline-offset-4 decoration-[var(--p-purple)]";

  return (
    <div className="space-y-10">
      {/* 18 區對照區 */}
      <section id="districts" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold">{labels.districtsHeading}</h2>
            <p className="mt-1 text-sm text-[var(--p-secondary)]">{labels.districtsSub}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--p-secondary)]">{labels.sortLabel}</span>
            {(
              [
                ["emi", labels.sortEmi],
                ["total", labels.sortTotal],
                ["degree", labels.sortDegree],
                ["classes", labels.sortClasses],
              ] as [SortKey, string][]
            ).map(([key, text]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSortBy(key)}
                className={`rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                  sortBy === key
                    ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-white"
                    : "border-stone-300 bg-white text-[var(--p-fg)] hover:border-[var(--p-purple)]"
                }`}
              >
                {text}
              </button>
            ))}
          </div>
        </div>

        {/* 桌面版表格 */}
        <div className="hidden overflow-hidden rounded-2xl border border-stone-300 bg-white md:block">
          <table className="w-full border-collapse text-left text-sm tabular-nums">
            <thead className="bg-[var(--p-card)] text-xs text-[var(--p-secondary)]">
              <tr className="border-b border-stone-300">
                <th className="px-4 py-3 font-semibold">{labels.colDistrict}</th>
                <th className="px-3 py-3 text-right font-semibold">{labels.colSchoolsClasses}</th>
                <th className="px-3 py-3 text-right font-semibold">{labels.colDss}</th>
                <th className="px-4 py-3 font-semibold">{labels.colEmiMath}</th>
                <th className="px-3 py-3 text-right font-semibold">{labels.colMixMath}</th>
                <th className="px-3 py-3 text-right font-semibold">{labels.colDegreeEnrolled}</th>
                <th className="px-3 py-3 text-right font-semibold">{labels.colPending}</th>
                <th className="px-4 py-3 text-right font-semibold" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {sortedDistricts.map((d) => {
                const isSelected = selectedDistrict === d.slug;
                return (
                  <tr
                    key={d.slug}
                    className={isSelected ? "bg-purple-50/70" : "hover:bg-stone-50/80"}
                  >
                    <td className="px-4 py-3 font-semibold">
                      <button
                        type="button"
                        onClick={() => handleSelectDistrictFromTable(d.slug)}
                        className="text-left underline decoration-stone-400 underline-offset-4 hover:decoration-[var(--p-purple)]"
                      >
                        {d.zhLabel}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-right">
                      {d.total} {labels.schoolsUnit} / {d.s1Classes} {labels.classesUnit}
                    </td>
                    <td className="px-3 py-3 text-right">{d.dssCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                        <span className="text-[var(--p-purple)]">
                          {d.emiMath} / {d.total} ({d.emiMathPct}%)
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded bg-stone-200">
                        <div
                          className="h-full bg-[var(--p-purple)]"
                          style={{ width: `${d.emiMathPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right">{d.mixMath}</td>
                    <td className="px-3 py-3 text-right font-semibold">
                      {d.degreeEnrolled} ({d.degreeEnrolledPct}%)
                    </td>
                    <td className="px-3 py-3 text-right text-[var(--p-secondary)]">
                      {d.pending}
                    </td>
                    <td className="px-4 py-3 text-right text-xs">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectDistrictFromTable(d.slug)}
                          className="rounded-md border border-stone-300 bg-white px-2 py-1 font-semibold hover:border-[var(--p-fg)]"
                        >
                          {labels.filterDistrictBtn}
                        </button>
                        {d.districtArticleSlug && (
                          <a
                            href={localeHref(`/blog/${d.districtArticleSlug}`, locale)}
                            className={`py-1 ${linkCls}`}
                          >
                            {labels.guideLinkText}
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 窄屏卡片視圖 */}
        <div className="grid gap-3 md:hidden">
          {sortedDistricts.map((d) => (
            <div
              key={d.slug}
              className="rounded-2xl border border-stone-300 bg-white p-3.5 text-sm tabular-nums"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectDistrictFromTable(d.slug)}
                  className="text-base font-bold underline decoration-[var(--p-purple)] underline-offset-4"
                >
                  {d.zhLabel}
                </button>
                <span className="text-xs text-[var(--p-secondary)]">
                  {d.total} {labels.schoolsUnit} · {d.s1Classes} {labels.classesUnit} ·{" "}
                  {labels.colDss} {d.dssCount}
                </span>
              </div>
              <div className="mt-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{labels.colEmiMath}</span>
                  <span className="text-[var(--p-purple)]">
                    {d.emiMath} / {d.total} ({d.emiMathPct}%)
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded bg-stone-200">
                  <div
                    className="h-full bg-[var(--p-purple)]"
                    style={{ width: `${d.emiMathPct}%` }}
                  />
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--p-secondary)]">
                <span>
                  {labels.colMixMath}: {d.mixMath} · {labels.colDegreeEnrolled}: {d.degreeEnrolled}{" "}
                  · {labels.colPending}: {d.pending}
                </span>
                {d.districtArticleSlug && (
                  <a
                    href={localeHref(`/blog/${d.districtArticleSlug}`, locale)}
                    className={`font-semibold text-[var(--p-fg)] ${linkCls}`}
                  >
                    {labels.guideLinkText}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 439 校實時篩選明細表 */}
      <section id="schools" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold">{labels.schoolsHeading}</h2>
          <p className="text-sm font-semibold text-[var(--p-purple)] tabular-nums">
            {loadingAll
              ? locale === "sc"
                ? "正在载入全港 439 校…"
                : "正在載入全港 439 校…"
              : `${labels.showingPrefix} ${displayMatchedTotal} ${labels.showingMid} ${totalSchools} ${labels.showingSuffix}`}
          </p>
        </div>

        {/* 篩選控制面板 */}
        <div className="space-y-3 rounded-2xl border border-stone-300 bg-[var(--p-card)] p-4">
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="search"
              value={search}
              onFocus={ensureAllSchools}
              onChange={(e) => {
                ensureAllSchools();
                setSearch(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchPlaceholder}
              className="min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-[var(--p-fg)] focus:border-[var(--p-purple)] focus:outline-none"
            />
            <select
              value={selectedDistrict}
              onChange={(e) => {
                ensureAllSchools();
                setSelectedDistrict(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              aria-label={labels.allDistricts}
              className="min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-[var(--p-fg)]"
            >
              <option value="all">{labels.allDistricts}</option>
              {districts.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.zhLabel} ({d.total})
                </option>
              ))}
            </select>
            <select
              value={selectedKind}
              onChange={(e) => {
                ensureAllSchools();
                setSelectedKind(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              aria-label={labels.allKinds}
              className="min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-[var(--p-fg)]"
            >
              <option value="all">{labels.allKinds}</option>
              {labels.kindOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <select
              value={selectedMoi}
              onChange={(e) => {
                ensureAllSchools();
                setSelectedMoi(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              aria-label={labels.allMoi}
              className="min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-[var(--p-fg)]"
            >
              <option value="all">{labels.allMoi}</option>
              {labels.moiOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {labels.scopeFilterOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    ensureAllSchools();
                    setSelectedScope(opt.value);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  className={`rounded-full border px-3 py-1 font-semibold transition ${
                    selectedScope === opt.value
                      ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-white"
                      : "border-stone-300 bg-white text-[var(--p-fg)] hover:border-[var(--p-purple)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium">
                <input
                  type="checkbox"
                  checked={onlyDp}
                  onChange={(e) => {
                    ensureAllSchools();
                    setOnlyDp(e.target.checked);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  className="h-4 w-4 accent-[var(--p-purple)]"
                />
                {labels.onlyDpLabel}
              </label>
              <button
                type="button"
                onClick={resetAll}
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 font-semibold hover:border-[var(--p-fg)]"
              >
                {labels.resetBtn}
              </button>
            </div>
          </div>
        </div>

        {/* 逐校明細卡片清單 */}
        {filteredSchools.length === 0 ? (
          <p className="rounded-2xl border border-stone-300 bg-white p-6 text-center text-sm text-[var(--p-secondary)]">
            {labels.emptyState}
          </p>
        ) : (
          <>
          <div className="grid gap-3 md:grid-cols-2">
            {visibleSchools.map((sch) => {
              const moiBadgeCls =
                sch.moiTier === "emi"
                  ? "bg-purple-100 text-purple-900 border-purple-300"
                  : sch.moiTier === "mix"
                    ? "bg-amber-50 text-amber-900 border-amber-300"
                    : "bg-stone-100 text-stone-800 border-stone-300";
              return (
                <article
                  key={sch.id}
                  className="flex min-w-0 flex-col justify-between rounded-2xl border border-stone-300 bg-white p-4 text-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-bold">
                        <a
                          href={localeHref(`/schools/secondary/${sch.slug}`, locale)}
                          className={linkCls}
                        >
                          {sch.nameLabel}
                        </a>
                      </h3>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold ${moiBadgeCls}`}
                      >
                        {sch.moiLabel}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[var(--p-secondary)] tabular-nums">
                      {sch.districtLabel} · {sch.kindLabel} · {sch.sexLabel} ·{" "}
                      {sch.classes > 0 ? `${sch.classes} ${labels.classesUnit}` : "—"} ·{" "}
                      {sch.dpLabel || sch.centralLabel}
                    </p>

                    <div className="mt-2.5 space-y-1 text-xs leading-relaxed">
                      {sch.enSubjectsLabel && sch.enSubjectsLabel !== "-" && (
                        <p className="line-clamp-2 text-[var(--p-fg)]">
                          <span className="font-semibold text-[var(--p-secondary)]">
                            {labels.enSubjectsPrefix}
                          </span>
                          {sch.enSubjectsLabel}
                        </p>
                      )}
                      {sch.mixNoteLabel && sch.mixNoteLabel !== "-" && (
                        <p className="line-clamp-2 text-[var(--p-secondary)]">
                          <span className="font-semibold">{labels.mixNotePrefix}</span>
                          {sch.mixNoteLabel}
                        </p>
                      )}
                    </div>

                    <div className="mt-2.5 rounded-xl bg-stone-50 px-3 py-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-1 font-semibold">
                        <span className="text-[var(--p-purple)]">{sch.outcomeScopeLabel}</span>
                        {sch.cohortLabel && (
                          <span className="text-[var(--p-secondary)]">
                            {labels.cohortPrefix}
                            {sch.cohortLabel}
                          </span>
                        )}
                      </div>
                      {sch.resultSummaryLabel && (
                        <p className="mt-1 leading-relaxed text-[var(--p-fg)]">
                          {sch.resultSummaryLabel}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-stone-200 pt-2.5 text-xs font-semibold">
                    {sch.reportSlug && (
                      <a
                        href={localeHref(`/reports/${sch.reportSlug}`, locale)}
                        className="text-[var(--p-purple)] underline underline-offset-4"
                      >
                        {labels.reportBadge}
                      </a>
                    )}
                    {sch.primaryRefUrl && (
                      <a
                        href={sch.primaryRefUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkCls}
                      >
                        {labels.officialSourceBadge} ({sch.primaryRefLabel}) ↗
                      </a>
                    )}
                    <a
                      href={localeHref("/tools/s1-discretionary-matcher", locale)}
                      className="text-[var(--p-secondary)] underline underline-offset-4 hover:text-[var(--p-fg)]"
                    >
                      {labels.matcherLinkText}
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          {(!allSchools || visibleLimit < filteredSchools.length) && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={loadingAll}
                onClick={() => {
                  ensureAllSchools();
                  setVisibleLimit((v) => v + PAGE_SIZE);
                }}
                className="rounded-xl border border-[var(--p-fg)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--p-fg)] transition hover:bg-stone-50 disabled:opacity-60"
              >
                {loadingAll
                  ? locale === "sc"
                    ? "正在载入其余学校…"
                    : "正在載入其餘學校…"
                  : locale === "sc"
                    ? `加载更多学校（当前显示 ${visibleSchools.length} / ${displayMatchedTotal} 所）`
                    : `載入更多學校（目前顯示 ${visibleSchools.length} / ${displayMatchedTotal} 所）`}
              </button>
            </div>
          )}
          </>
        )}
      </section>
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type {
  CostRoutePreset,
  EducationCostBundle,
} from "@/lib/education-cost-data";
import { localeHref, type Locale } from "@/lib/i18n";

export type EducationCostLabels = {
  presetsTitle: string;
  stageKgTitle: string;
  stagePrimaryTitle: string;
  stageSecondaryTitle: string;
  freeOptionKg: string;
  freeOptionPrimary: string;
  freeOptionSecondary: string;
  customSchoolOption: string;
  searchKgPlaceholder: string;
  searchPrimaryPlaceholder: string;
  searchSecondaryPlaceholder: string;
  certPdfLink: string;
  schoolProfileLink: string;
  reportLink: string;
  fiveYearChangePrefix: string;
  fiveYearChangeSuffix: string;
  remissionPrefix: string;
  assumptionsTitle: string;
  inflationLabel: string;
  inflationNote: string;
  inflationOffTag: string;
  inflationOnTag: string;
  extrasToggleLabel: string;
  extrasMonthsLabel: string;
  extrasUnitPerMonth: string;
  extrasBusLabel: string;
  extrasLunchLabel: string;
  extrasBooksLabel: string;
  extrasActivityLabel: string;
  summaryTitle: string;
  summaryOfficialLabel: string;
  summaryOfficialSub: string;
  summaryProjectionNote: string;
  summaryKgSubLabel: string;
  summaryPrimarySubLabel: string;
  summarySecondarySubLabel: string;
  summaryPeakLabel: string;
  summaryExtrasLabel: string;
  summaryGrandTotalLabel: string;
  chartTitle: string;
  chartLegendKg: string;
  chartLegendPrimary: string;
  chartLegendSecondary: string;
  chartLegendExtras: string;
  tableYearCol: string;
  tableStageCol: string;
  tableOfficialCol: string;
  tableExtrasCol: string;
  tableTotalCol: string;
  stageNames: {
    kg: string;
    primary: string;
    secondary: string;
  };
  relatedToolsTitle: string;
  relatedKgSubsidy: string;
  relatedPrimaryFees: string;
  relatedP2SPathways: string;
  yearsUnit: string;
};

const YEAR_LEVELS = [
  { key: "K1", stage: "kg" as const, yearIndex: 0 },
  { key: "K2", stage: "kg" as const, yearIndex: 1 },
  { key: "K3", stage: "kg" as const, yearIndex: 2 },
  { key: "P1", stage: "primary" as const, yearIndex: 3 },
  { key: "P2", stage: "primary" as const, yearIndex: 4 },
  { key: "P3", stage: "primary" as const, yearIndex: 5 },
  { key: "P4", stage: "primary" as const, yearIndex: 6 },
  { key: "P5", stage: "primary" as const, yearIndex: 7 },
  { key: "P6", stage: "primary" as const, yearIndex: 8 },
  { key: "S1", stage: "secondary" as const, yearIndex: 9 },
  { key: "S2", stage: "secondary" as const, yearIndex: 10 },
  { key: "S3", stage: "secondary" as const, yearIndex: 11 },
  { key: "S4", stage: "secondary" as const, yearIndex: 12 },
  { key: "S5", stage: "secondary" as const, yearIndex: 13 },
  { key: "S6", stage: "secondary" as const, yearIndex: 14 },
];

const fmtHkd = (v: number) => `HK$${Math.round(v).toLocaleString("en-US")}`;

export default function EducationCostCalculatorClient({
  bundle,
  dataUrl,
  locale,
  labels,
}: {
  bundle: EducationCostBundle;
  dataUrl: string;
  locale: Locale;
  labels: EducationCostLabels;
}) {
  const [fullBundle, setFullBundle] = useState<EducationCostBundle | null>(null);
  const fetchPromiseRef = useRef<Promise<void> | null>(null);

  const ensureFullBundle = () => {
    if (fullBundle) return;
    if (!fetchPromiseRef.current) {
      fetchPromiseRef.current = fetch(dataUrl, { cache: "force-cache" })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<EducationCostBundle>;
        })
        .then((data) => {
          setFullBundle(data);
        })
        .catch(() => {
          fetchPromiseRef.current = null;
        });
    }
  };

  useEffect(() => {
    ensureFullBundle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataUrl]);

  const activeBundle = fullBundle ?? bundle;

  const [activePresetId, setActivePresetId] = useState<string>("dbs-through");

  const [kgMode, setKgMode] = useState<"free" | "school">("free");
  const [kgSlug, setKgSlug] = useState<string>(bundle.kgs[0]?.optionKey ?? "");
  const [kgSearch, setKgSearch] = useState<string>("");

  const [primaryMode, setPrimaryMode] = useState<"free" | "school">("school");
  const [primaryId, setPrimaryId] = useState<string>("510777");
  const [primarySearch, setPrimarySearch] = useState<string>("");

  const [secondaryMode, setSecondaryMode] = useState<"free" | "school">("school");
  const [secondaryId, setSecondaryId] = useState<string>("diocesan-boys-school-aeaf72");
  const [secondarySearch, setSecondarySearch] = useState<string>("");

  const [annualIncreasePct, setAnnualIncreasePct] = useState<number>(0);

  const [enableExtras, setEnableExtras] = useState<boolean>(false);
  const [monthlyBus, setMonthlyBus] = useState<number>(1200);
  const [monthlyLunch, setMonthlyLunch] = useState<number>(750);
  const [monthlyBooks, setMonthlyBooks] = useState<number>(350);
  const [monthlyActivity, setMonthlyActivity] = useState<number>(1500);

  const filteredKgs = useMemo(() => {
    const q = kgSearch.trim().toLowerCase();
    const list = q
      ? activeBundle.kgs.filter((k) => k.searchKey.includes(q))
      : activeBundle.kgs;
    return list.slice(0, 120);
  }, [activeBundle.kgs, kgSearch]);

  const filteredPrimaries = useMemo(() => {
    const q = primarySearch.trim().toLowerCase();
    return q
      ? activeBundle.primaries.filter((p) => p.searchKey.includes(q))
      : activeBundle.primaries;
  }, [activeBundle.primaries, primarySearch]);

  const filteredSecondaries = useMemo(() => {
    const q = secondarySearch.trim().toLowerCase();
    return q
      ? activeBundle.secondaries.filter((s) => s.searchKey.includes(q))
      : activeBundle.secondaries;
  }, [activeBundle.secondaries, secondarySearch]);

  const selectedKg = useMemo(
    () => activeBundle.kgs.find((k) => k.optionKey === kgSlug) ?? activeBundle.kgs[0] ?? null,
    [activeBundle.kgs, kgSlug],
  );
  const selectedPrimary = useMemo(
    () => activeBundle.primaries.find((p) => p.optionKey === primaryId) ?? activeBundle.primaries[0] ?? null,
    [activeBundle.primaries, primaryId],
  );
  const selectedSecondary = useMemo(
    () => activeBundle.secondaries.find((s) => s.id === secondaryId) ?? activeBundle.secondaries[0] ?? null,
    [activeBundle.secondaries, secondaryId],
  );

  const applyPreset = (p: CostRoutePreset) => {
    setActivePresetId(p.id);
    setKgMode(p.kgMode);
    if (p.kgSlug) setKgSlug(p.kgSlug);
    setPrimaryMode(p.primaryMode);
    if (p.primaryId) setPrimaryId(p.primaryId);
    setSecondaryMode(p.secondaryMode);
    if (p.secondaryId) setSecondaryId(p.secondaryId);
  };

  const annualExtrasAmount = enableExtras
    ? (monthlyBus + monthlyLunch + monthlyBooks + monthlyActivity) * 10
    : 0;

  const yearRows = useMemo(() => {
    const factorRate = annualIncreasePct / 100;
    return YEAR_LEVELS.map((lvl) => {
      let baseOfficial = 0;
      if (lvl.stage === "kg" && kgMode === "school" && selectedKg) {
        baseOfficial = selectedKg.annualFee;
      } else if (lvl.stage === "primary" && primaryMode === "school" && selectedPrimary) {
        baseOfficial = selectedPrimary.annualFee;
      } else if (lvl.stage === "secondary" && secondaryMode === "school" && selectedSecondary) {
        baseOfficial = selectedSecondary.feesByLevel[lvl.yearIndex - 9] ?? 0;
      }
      const adjustedOfficial =
        factorRate > 0
          ? Math.round(baseOfficial * Math.pow(1 + factorRate, lvl.yearIndex))
          : baseOfficial;
      const extras = annualExtrasAmount;
      return {
        ...lvl,
        baseOfficial,
        official: adjustedOfficial,
        extras,
        total: adjustedOfficial + extras,
      };
    });
  }, [
    annualIncreasePct,
    annualExtrasAmount,
    kgMode,
    primaryMode,
    secondaryMode,
    selectedKg,
    selectedPrimary,
    selectedSecondary,
  ]);

  const totals = useMemo(() => {
    let kgTotal = 0;
    let primaryTotal = 0;
    let secondaryTotal = 0;
    let extrasTotal = 0;
    let peakYear = yearRows[0];
    let maxBarVal = 1;

    for (const r of yearRows) {
      if (r.stage === "kg") kgTotal += r.official;
      if (r.stage === "primary") primaryTotal += r.official;
      if (r.stage === "secondary") secondaryTotal += r.official;
      extrasTotal += r.extras;
      if (r.official > peakYear.official) peakYear = r;
      if (r.total > maxBarVal) maxBarVal = r.total;
    }

    const officialTotal = kgTotal + primaryTotal + secondaryTotal;
    const grandTotal = officialTotal + extrasTotal;

    return {
      kgTotal,
      primaryTotal,
      secondaryTotal,
      officialTotal,
      extrasTotal,
      grandTotal,
      peakYear,
      maxBarVal,
    };
  }, [yearRows]);

  const linkCls = "underline underline-offset-4 decoration-[var(--p-purple)]";

  return (
    <div className="space-y-6">
      {/* 1) 四組真實路線預設 */}
      <section className="space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--p-secondary)]">
          {labels.presetsTitle}
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {activeBundle.presets.map((p) => {
            const active = activePresetId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`min-w-0 rounded-2xl border-2 p-3.5 text-left transition ${
                  active
                    ? "border-[var(--p-purple)] bg-purple-50/70"
                    : "border-stone-300 bg-white hover:border-[var(--p-fg)]"
                }`}
              >
                <div className="text-sm font-bold leading-snug">{p.label}</div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--p-secondary)]">
                  {p.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2) 三學段選校配置區 */}
      <section className="grid gap-4 lg:grid-cols-3">
        {/* K1-K3 幼稚園 */}
        <div className="min-w-0 space-y-3 rounded-2xl border border-stone-300 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold">{labels.stageKgTitle}</h2>
            <span className="text-xs font-semibold text-[var(--p-purple)] tabular-nums">
              3 {labels.yearsUnit} · {fmtHkd(totals.kgTotal)}
            </span>
          </div>

          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setActivePresetId("");
                setKgMode("free");
              }}
              className={`flex-1 rounded-lg border px-2.5 py-2 font-semibold ${
                kgMode === "free"
                  ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-white"
                  : "border-stone-300 bg-stone-50 text-[var(--p-fg)]"
              }`}
            >
              {labels.freeOptionKg}
            </button>
            <button
              type="button"
              onClick={() => {
                setActivePresetId("");
                setKgMode("school");
              }}
              className={`flex-1 rounded-lg border px-2.5 py-2 font-semibold ${
                kgMode === "school"
                  ? "border-[var(--p-purple)] bg-[var(--p-purple)] text-white"
                  : "border-stone-300 bg-stone-50 text-[var(--p-fg)]"
              }`}
            >
              {labels.customSchoolOption}
            </button>
          </div>

          <div className="space-y-2">
            <input
              type="search"
              value={kgSearch}
              onFocus={ensureFullBundle}
              onChange={(e) => {
                ensureFullBundle();
                setKgSearch(e.target.value);
                setKgMode("school");
                setActivePresetId("");
              }}
              placeholder={labels.searchKgPlaceholder}
              aria-label={labels.searchKgPlaceholder}
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs focus:border-[var(--p-purple)] focus:bg-white focus:outline-none"
            />
            <select
              value={kgSlug}
              onChange={(e) => {
                setKgSlug(e.target.value);
                setKgMode("school");
                setActivePresetId("");
              }}
              aria-label={labels.stageKgTitle}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium"
            >
              {filteredKgs.map((k) => (
                <option key={k.optionKey} value={k.optionKey}>
                  {k.name} ({k.districtLabel} · {fmtHkd(k.annualFee)})
                </option>
              ))}
            </select>
          </div>

          {kgMode === "school" && selectedKg && (
            <div className="rounded-xl bg-stone-50 p-3 text-xs leading-relaxed">
              <p className="font-bold">{selectedKg.name}</p>
              <p className="mt-0.5 text-[var(--p-secondary)]">
                {selectedKg.districtLabel} · {selectedKg.basisLabel} · {selectedKg.feeNoteLabel}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-3 font-semibold">
                <a
                  href={localeHref(`/schools/kindergarten/${selectedKg.slug}`, locale)}
                  className={linkCls}
                >
                  {labels.schoolProfileLink} →
                </a>
                {selectedKg.officialUrl && (
                  <a
                    href={selectedKg.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkCls}
                  >
                    KGP ↗
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* P1-P6 小學 */}
        <div className="min-w-0 space-y-3 rounded-2xl border border-stone-300 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold">{labels.stagePrimaryTitle}</h2>
            <span className="text-xs font-semibold text-[var(--p-purple)] tabular-nums">
              6 {labels.yearsUnit} · {fmtHkd(totals.primaryTotal)}
            </span>
          </div>

          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setActivePresetId("");
                setPrimaryMode("free");
              }}
              className={`flex-1 rounded-lg border px-2.5 py-2 font-semibold ${
                primaryMode === "free"
                  ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-white"
                  : "border-stone-300 bg-stone-50 text-[var(--p-fg)]"
              }`}
            >
              {labels.freeOptionPrimary}
            </button>
            <button
              type="button"
              onClick={() => {
                setActivePresetId("");
                setPrimaryMode("school");
              }}
              className={`flex-1 rounded-lg border px-2.5 py-2 font-semibold ${
                primaryMode === "school"
                  ? "border-[var(--p-purple)] bg-[var(--p-purple)] text-white"
                  : "border-stone-300 bg-stone-50 text-[var(--p-fg)]"
              }`}
            >
              {labels.customSchoolOption}
            </button>
          </div>

          <div className="space-y-2">
            <input
              type="search"
              value={primarySearch}
              onFocus={ensureFullBundle}
              onChange={(e) => {
                ensureFullBundle();
                setPrimarySearch(e.target.value);
                setPrimaryMode("school");
                setActivePresetId("");
              }}
              placeholder={labels.searchPrimaryPlaceholder}
              aria-label={labels.searchPrimaryPlaceholder}
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs focus:border-[var(--p-purple)] focus:bg-white focus:outline-none"
            />
            <select
              value={primaryId}
              onChange={(e) => {
                setPrimaryId(e.target.value);
                setPrimaryMode("school");
                setActivePresetId("");
              }}
              aria-label={labels.stagePrimaryTitle}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium"
            >
              {filteredPrimaries.map((p) => (
                <option key={p.optionKey} value={p.optionKey}>
                  {p.name} ({p.kindLabel} · {fmtHkd(p.annualFee)})
                </option>
              ))}
            </select>
          </div>

          {primaryMode === "school" && selectedPrimary && (
            <div className="rounded-xl bg-stone-50 p-3 text-xs leading-relaxed">
              <p className="font-bold">{selectedPrimary.name}</p>
              <p className="mt-0.5 text-[var(--p-secondary)] tabular-nums">
                {selectedPrimary.kindLabel} · {fmtHkd(selectedPrimary.annualFee)}/yr ·{" "}
                {labels.fiveYearChangePrefix} {selectedPrimary.fiveYearPct > 0 ? `+${selectedPrimary.fiveYearPct}%` : `${selectedPrimary.fiveYearPct}%`}
                {labels.fiveYearChangeSuffix}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-3 font-semibold">
                <a
                  href={selectedPrimary.certPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkCls}
                >
                  {labels.certPdfLink} ↗
                </a>
                {selectedPrimary.slug && (
                  <a
                    href={localeHref(`/schools/primary/${selectedPrimary.slug}`, locale)}
                    className={linkCls}
                  >
                    {labels.schoolProfileLink}
                  </a>
                )}
                {selectedPrimary.reportSlug && (
                  <a
                    href={localeHref(`/reports/${selectedPrimary.reportSlug}`, locale)}
                    className="text-[var(--p-purple)] underline"
                  >
                    {labels.reportLink}
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* S1-S6 中學 */}
        <div className="min-w-0 space-y-3 rounded-2xl border border-stone-300 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold">{labels.stageSecondaryTitle}</h2>
            <span className="text-xs font-semibold text-[var(--p-purple)] tabular-nums">
              6 {labels.yearsUnit} · {fmtHkd(totals.secondaryTotal)}
            </span>
          </div>

          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setActivePresetId("");
                setSecondaryMode("free");
              }}
              className={`flex-1 rounded-lg border px-2.5 py-2 font-semibold ${
                secondaryMode === "free"
                  ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-white"
                  : "border-stone-300 bg-stone-50 text-[var(--p-fg)]"
              }`}
            >
              {labels.freeOptionSecondary}
            </button>
            <button
              type="button"
              onClick={() => {
                setActivePresetId("");
                setSecondaryMode("school");
              }}
              className={`flex-1 rounded-lg border px-2.5 py-2 font-semibold ${
                secondaryMode === "school"
                  ? "border-[var(--p-purple)] bg-[var(--p-purple)] text-white"
                  : "border-stone-300 bg-stone-50 text-[var(--p-fg)]"
              }`}
            >
              {labels.customSchoolOption}
            </button>
          </div>

          <div className="space-y-2">
            <input
              type="search"
              value={secondarySearch}
              onFocus={ensureFullBundle}
              onChange={(e) => {
                ensureFullBundle();
                setSecondarySearch(e.target.value);
                setSecondaryMode("school");
                setActivePresetId("");
              }}
              placeholder={labels.searchSecondaryPlaceholder}
              aria-label={labels.searchSecondaryPlaceholder}
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs focus:border-[var(--p-purple)] focus:bg-white focus:outline-none"
            />
            <select
              value={secondaryId}
              onChange={(e) => {
                setSecondaryId(e.target.value);
                setSecondaryMode("school");
                setActivePresetId("");
              }}
              aria-label={labels.stageSecondaryTitle}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium"
            >
              {filteredSecondaries.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.districtLabel} · 6y {fmtHkd(s.sixYearTotal)})
                </option>
              ))}
            </select>
          </div>

          {secondaryMode === "school" && selectedSecondary && (
            <div className="rounded-xl bg-stone-50 p-3 text-xs leading-relaxed">
              <p className="font-bold">{selectedSecondary.name}</p>
              <p className="mt-0.5 text-[var(--p-secondary)] tabular-nums">
                S1 {fmtHkd(selectedSecondary.feesByLevel[0])} → S6{" "}
                {fmtHkd(selectedSecondary.feesByLevel[5])}
              </p>
              {selectedSecondary.remissionSummary && (
                <p className="mt-1 line-clamp-2 text-[var(--p-secondary)]">
                  {labels.remissionPrefix}
                  {selectedSecondary.remissionSummary}
                </p>
              )}
              <div className="mt-1.5 flex flex-wrap gap-3 font-semibold">
                {selectedSecondary.slug && (
                  <a
                    href={localeHref(`/schools/secondary/${selectedSecondary.slug}`, locale)}
                    className={linkCls}
                  >
                    {labels.schoolProfileLink} →
                  </a>
                )}
                {selectedSecondary.reportSlug && (
                  <a
                    href={localeHref(`/reports/${selectedSecondary.reportSlug}`, locale)}
                    className="text-[var(--p-purple)] underline"
                  >
                    {labels.reportLink}
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3) 情境假設控制列（加幅滑桿 ＋ 非學費開支分欄開關） */}
      <section className="rounded-2xl border border-stone-300 bg-[var(--p-card)] p-4 sm:p-5">
        <h3 className="text-sm font-bold">{labels.assumptionsTitle}</h3>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-stone-300 bg-white p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
              <label htmlFor="inflation-slider">{labels.inflationLabel}</label>
              <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[var(--p-purple)] tabular-nums">
                {annualIncreasePct === 0
                  ? labels.inflationOffTag
                  : `${annualIncreasePct}% · ${labels.inflationOnTag}`}
              </span>
            </div>
            <input
              id="inflation-slider"
              type="range"
              min={0}
              max={6}
              step={1}
              value={annualIncreasePct}
              onChange={(e) => setAnnualIncreasePct(Number(e.target.value))}
              className="mt-2.5 w-full accent-[var(--p-purple)]"
            />
            <p className="mt-1 text-[var(--p-secondary)]">{labels.inflationNote}</p>
          </div>

          <div className="rounded-xl border border-stone-300 bg-white p-3.5 text-xs">
            <label className="flex cursor-pointer items-center justify-between gap-2 font-semibold">
              <span>{labels.extrasToggleLabel}</span>
              <input
                type="checkbox"
                checked={enableExtras}
                onChange={(e) => setEnableExtras(e.target.checked)}
                className="h-4 w-4 accent-[var(--p-purple)]"
              />
            </label>
            <p className="mt-1 text-[var(--p-secondary)]">{labels.extrasMonthsLabel}</p>

            {enableExtras && (
              <div className="mt-3 grid grid-cols-2 gap-2.5 tabular-nums">
                <label className="block">
                  <span className="text-[11px] text-[var(--p-secondary)]">
                    {labels.extrasBusLabel} ({labels.extrasUnitPerMonth})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={monthlyBus}
                    onChange={(e) => setMonthlyBus(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1 w-full rounded-lg border border-stone-300 px-2 py-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[var(--p-secondary)]">
                    {labels.extrasLunchLabel} ({labels.extrasUnitPerMonth})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={monthlyLunch}
                    onChange={(e) => setMonthlyLunch(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1 w-full rounded-lg border border-stone-300 px-2 py-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[var(--p-secondary)]">
                    {labels.extrasBooksLabel} ({labels.extrasUnitPerMonth})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={monthlyBooks}
                    onChange={(e) => setMonthlyBooks(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1 w-full rounded-lg border border-stone-300 px-2 py-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[var(--p-secondary)]">
                    {labels.extrasActivityLabel} ({labels.extrasUnitPerMonth})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={monthlyActivity}
                    onChange={(e) => setMonthlyActivity(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1 w-full rounded-lg border border-stone-300 px-2 py-1 text-xs"
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4) 15 年總帳彙總卡片 */}
      <section className="rounded-2xl border-2 border-[var(--p-fg)] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-xl font-bold">{labels.summaryTitle}</h2>
          <span className="text-xs font-semibold text-[var(--p-purple)]">
            {annualIncreasePct === 0 ? labels.summaryOfficialSub : labels.summaryProjectionNote}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 tabular-nums">
          <div className="col-span-2 rounded-xl bg-[var(--p-fg)] p-4 text-white sm:col-span-1">
            <dt className="text-xs opacity-85">{labels.summaryOfficialLabel}</dt>
            <dd id="official-total-amount" className="mt-1 font-serif text-2xl font-bold">
              {fmtHkd(totals.officialTotal)}
            </dd>
          </div>
          <div className="rounded-xl bg-stone-50 p-3.5">
            <dt className="text-xs text-[var(--p-secondary)]">{labels.summaryKgSubLabel}</dt>
            <dd className="mt-1 text-lg font-bold">{fmtHkd(totals.kgTotal)}</dd>
          </div>
          <div className="rounded-xl bg-stone-50 p-3.5">
            <dt className="text-xs text-[var(--p-secondary)]">{labels.summaryPrimarySubLabel}</dt>
            <dd className="mt-1 text-lg font-bold">{fmtHkd(totals.primaryTotal)}</dd>
          </div>
          <div className="rounded-xl bg-stone-50 p-3.5">
            <dt className="text-xs text-[var(--p-secondary)]">{labels.summarySecondarySubLabel}</dt>
            <dd className="mt-1 text-lg font-bold">{fmtHkd(totals.secondaryTotal)}</dd>
          </div>
          <div className="rounded-xl bg-stone-50 p-3.5">
            <dt className="text-xs text-[var(--p-secondary)]">{labels.summaryPeakLabel}</dt>
            <dd className="mt-1 text-lg font-bold">
              {totals.peakYear.key} · {fmtHkd(totals.peakYear.official)}
            </dd>
          </div>
        </dl>

        {enableExtras && (
          <div className="mt-3 grid gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-3.5 text-sm sm:grid-cols-2 tabular-nums">
            <div>
              <span className="text-xs text-[var(--p-secondary)]">{labels.summaryExtrasLabel}：</span>
              <strong id="extras-total-amount" className="font-bold">
                {fmtHkd(totals.extrasTotal)}
              </strong>
            </div>
            <div>
              <span className="text-xs text-[var(--p-secondary)]">{labels.summaryGrandTotalLabel}：</span>
              <strong id="grand-total-amount" className="font-bold text-[var(--p-purple)]">
                {fmtHkd(totals.grandTotal)}
              </strong>
            </div>
          </div>
        )}

        {/* 15 年逐年現金流柱狀圖 */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <strong className="text-sm">{labels.chartTitle}</strong>
            <div className="flex flex-wrap gap-3 text-[var(--p-secondary)]">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-600" />
                {labels.chartLegendKg}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#5b21b6]" />
                {labels.chartLegendPrimary}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-stone-800" />
                {labels.chartLegendSecondary}
              </span>
              {enableExtras && (
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-400" />
                  {labels.chartLegendExtras}
                </span>
              )}
            </div>
          </div>

          <div
            className="mt-3 grid items-end gap-1 rounded-xl border border-stone-200 bg-stone-50/70 px-2 pb-2 pt-5 sm:gap-2 sm:px-4"
            style={{ gridTemplateColumns: "repeat(15, minmax(0, 1fr))" }}
          >
            {yearRows.map((r) => {
              const barColor =
                r.stage === "kg"
                  ? "bg-emerald-600"
                  : r.stage === "primary"
                    ? "bg-[#5b21b6]"
                    : "bg-stone-800";
              const officialPx =
                totals.maxBarVal > 0 ? Math.round((r.official / totals.maxBarVal) * 120) : 0;
              const extrasPx =
                totals.maxBarVal > 0 ? Math.round((r.extras / totals.maxBarVal) * 120) : 0;
              return (
                <div
                  key={r.key}
                  title={`${r.key}: ${fmtHkd(r.total)}`}
                  className="flex flex-col items-center"
                >
                  <div className="flex h-[128px] w-full flex-col justify-end overflow-hidden rounded-t">
                    {enableExtras && r.extras > 0 && (
                      <div
                        className="w-full bg-amber-400"
                        style={{ height: `${Math.max(2, extrasPx)}px` }}
                      />
                    )}
                    <div
                      className={`w-full ${barColor}`}
                      style={{ height: `${r.official > 0 ? Math.max(3, officialPx) : 2}px` }}
                    />
                  </div>
                  <span className="mt-1.5 text-[10px] font-semibold text-[var(--p-secondary)] tabular-nums sm:text-xs">
                    {r.key}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 逐年精確明細表（自動換行小卡/表） */}
        <div className="mt-5 grid grid-cols-3 gap-2 text-xs tabular-nums sm:grid-cols-5">
          {yearRows.map((r) => (
            <div key={`cell-${r.key}`} className="rounded-lg border border-stone-200 p-2">
              <div className="flex justify-between font-bold">
                <span>{r.key}</span>
                <span className="text-[var(--p-secondary)]">{labels.stageNames[r.stage]}</span>
              </div>
              <div className="mt-1 font-semibold">{fmtHkd(r.official)}</div>
              {enableExtras && (
                <div className="text-[11px] text-amber-800">+{fmtHkd(r.extras)}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 5) 關聯工具導流 */}
      <section className="rounded-2xl border border-stone-300 bg-stone-50/70 p-4 text-xs">
        <p className="font-bold text-[var(--p-fg)]">{labels.relatedToolsTitle}</p>
        <div className="mt-2 flex flex-wrap gap-4 font-semibold">
          <a href={localeHref("/tools/kg-subsidy-calculator", locale)} className={linkCls}>
            {labels.relatedKgSubsidy} →
          </a>
          <a href={localeHref("/lists/primary-fee-changes", locale)} className={linkCls}>
            {labels.relatedPrimaryFees} →
          </a>
          <a
            href={localeHref("/tools/primary-to-secondary-pathways", locale)}
            className={linkCls}
          >
            {labels.relatedP2SPathways} →
          </a>
        </div>
      </section>
    </div>
  );
}

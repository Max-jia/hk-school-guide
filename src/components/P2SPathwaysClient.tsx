"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type {
  LinkageType,
  P2SPathwaysBundle,
  PrimaryPathwayItem,
} from "@/lib/p2s-pathways";
import { localeHref, type Locale } from "@/lib/i18n";

export type P2SPathwaysLabels = {
  typeAllLabel: string;
  typeCards: {
    key: LinkageType;
    title: string;
    quotaText: string;
    desc: string;
  }[];
  searchPlaceholder: string;
  allFinance: string;
  financeOptions: { value: string; label: string }[];
  allDistricts: string;
  allSexes: string;
  sexOptions: { value: string; label: string }[];
  toggleEmiSec: string;
  toggleDegreeSec: string;
  toggleFreePrimary: string;
  toggleZeroExamP1: string;
  sortLabel: string;
  sortOptions: { value: string; label: string }[];
  resetBtn: string;
  showingPrefix: string;
  showingMid: string;
  showingSuffix: string;
  emptyState: string;
  primarySectionLabel: string;
  secondarySectionLabel: string;
  netPrefix: string;
  netSuffix: string;
  partBPrefix: string;
  freeGovAidedFee: string;
  assessPrefix: string;
  assessTestUnit: string;
  assessExamUnit: string;
  zeroExamBadge: string;
  primaryReportBtn: string;
  classesUnit: string;
  secondaryReportBtn: string;
  interviewGuideBtn: string;
  schoolsUnit: string;
};

type SortKey = "linkage" | "fee" | "net";

function getP1AssessSummary(item: PrimaryPathwayItem, labels: P2SPathwaysLabels): string {
  if (item.isZeroExamP1) return labels.zeroExamBadge;
  return `${labels.assessPrefix} ${item.assessP1Tests}${labels.assessTestUnit}${item.assessP1Exams}${labels.assessExamUnit}`;
}

const PAGE_SIZE = 24;

export default function P2SPathwaysClient({
  bundle,
  dataUrl,
  locale,
  labels,
}: {
  bundle: P2SPathwaysBundle;
  dataUrl: string;
  locale: Locale;
  labels: P2SPathwaysLabels;
}) {
  const [allItems, setAllItems] = useState<PrimaryPathwayItem[] | null>(null);
  const [loadingAll, setLoadingAll] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const fetchPromiseRef = useRef<Promise<void> | null>(null);

  const ensureAllItems = () => {
    if (allItems) return;
    if (!fetchPromiseRef.current) {
      setLoadingAll(true);
      fetchPromiseRef.current = fetch(dataUrl, { cache: "force-cache" })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<PrimaryPathwayItem[]>;
        })
        .then((rows) => {
          setAllItems(rows);
        })
        .catch(() => {
          fetchPromiseRef.current = null;
        })
        .finally(() => {
          setLoadingAll(false);
        });
    }
  };

  useEffect(() => {
    ensureAllItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataUrl]);

  const [selectedType, setSelectedType] = useState<LinkageType | "all">("all");
  const [search, setSearch] = useState("");
  const [financeFilter, setFinanceFilter] = useState("all");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [sexFilter, setSexFilter] = useState("all");
  const [onlyEmiSec, setOnlyEmiSec] = useState(false);
  const [onlyDegreeSec, setOnlyDegreeSec] = useState(false);
  const [onlyFreePrimary, setOnlyFreePrimary] = useState(false);
  const [onlyZeroExamP1, setOnlyZeroExamP1] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>("linkage");

  const hasActiveFilter =
    selectedType !== "all" ||
    search.trim().length > 0 ||
    financeFilter !== "all" ||
    districtFilter !== "all" ||
    sexFilter !== "all" ||
    onlyEmiSec ||
    onlyDegreeSec ||
    onlyFreePrimary ||
    onlyZeroExamP1;

  const sourceItems = allItems ?? bundle.items;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = sourceItems.filter((item) => {
      if (selectedType !== "all" && item.linkageType !== selectedType) return false;
      if (financeFilter === "gov-aided" && item.kindRaw !== "資助" && item.kindRaw !== "官立")
        return false;
      if (financeFilter === "dss" && item.kindRaw !== "直資") return false;
      if (financeFilter === "private" && item.kindRaw !== "私立") return false;
      if (districtFilter !== "all" && item.districtSlug !== districtFilter) return false;
      if (sexFilter !== "all" && item.sexRaw !== sexFilter) return false;
      if (onlyEmiSec && !item.hasEmiSecondary) return false;
      if (onlyDegreeSec && !item.hasDegreeEvidenceSecondary) return false;
      if (onlyFreePrimary && item.kindRaw !== "資助" && item.kindRaw !== "官立") return false;
      if (onlyZeroExamP1 && !item.isZeroExamP1) return false;
      if (q && !item.searchKey.includes(q)) return false;
      return true;
    });

    const sorted = [...list];
    const typeRank: Record<LinkageType, number> = {
      "through-train": 0,
      direct: 1,
      feeder: 2,
    };
    sorted.sort((a, b) => {
      if (sortBy === "fee") {
        return a.amount - b.amount || typeRank[a.linkageType] - typeRank[b.linkageType];
      }
      if (sortBy === "net") {
        const na = a.net ? Number(a.net) : 999;
        const nb = b.net ? Number(b.net) : 999;
        return na - nb || typeRank[a.linkageType] - typeRank[b.linkageType];
      }
      return (
        typeRank[a.linkageType] - typeRank[b.linkageType] ||
        a.amount - b.amount ||
        a.name.localeCompare(b.name, "zh-Hant")
      );
    });
    return sorted;
  }, [
    sourceItems,
    selectedType,
    search,
    financeFilter,
    districtFilter,
    sexFilter,
    onlyEmiSec,
    onlyDegreeSec,
    onlyFreePrimary,
    onlyZeroExamP1,
    sortBy,
  ]);

  const shownItems = filtered.slice(0, visibleCount);

  const resetAll = () => {
    setSelectedType("all");
    setSearch("");
    setFinanceFilter("all");
    setDistrictFilter("all");
    setSexFilter("all");
    setOnlyEmiSec(false);
    setOnlyDegreeSec(false);
    setOnlyFreePrimary(false);
    setOnlyZeroExamP1(false);
    setSortBy("linkage");
  };

  const linkCls = "underline underline-offset-4 decoration-[var(--p-purple)]";

  return (
    <div className="space-y-6">
      {/* 1) 三類銜接制度快速切換卡 */}
      <section className="grid gap-3 sm:grid-cols-3">
        {labels.typeCards.map((card) => {
          const active = selectedType === card.key;
          const cnt = bundle.summary.countsByType[card.key];
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setSelectedType(active ? "all" : card.key)}
              className={`min-w-0 rounded-2xl border-2 p-4 text-left transition ${
                active
                  ? "border-[var(--p-purple)] bg-purple-50/70"
                  : "border-stone-300 bg-white hover:border-[var(--p-fg)]"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-serif text-lg font-bold">{card.title}</span>
                <span className="rounded-full bg-[var(--p-fg)] px-2.5 py-0.5 text-xs font-semibold text-white tabular-nums">
                  {cnt} {labels.schoolsUnit}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-[var(--p-purple)]">
                {card.quotaText}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--p-secondary)]">
                {card.desc}
              </p>
            </button>
          );
        })}
      </section>

      {/* 2) 逆推篩選條件面板 */}
      <section className="space-y-3 rounded-2xl border border-stone-300 bg-[var(--p-card)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setSelectedType("all")}
              className={`rounded-full border px-3 py-1 font-semibold transition ${
                selectedType === "all"
                  ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-white"
                  : "border-stone-300 bg-white text-[var(--p-fg)]"
              }`}
            >
              {labels.typeAllLabel} ({bundle.summary.totalPrimary})
            </button>
            {labels.typeCards.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setSelectedType(c.key)}
                className={`rounded-full border px-3 py-1 font-semibold transition ${
                  selectedType === c.key
                    ? "border-[var(--p-purple)] bg-[var(--p-purple)] text-white"
                    : "border-stone-300 bg-white text-[var(--p-fg)]"
                }`}
              >
                {c.title} ({bundle.summary.countsByType[c.key]})
              </button>
            ))}
          </div>
          <p className="text-sm font-semibold text-[var(--p-purple)] tabular-nums">
            {labels.showingPrefix}{" "}
            {!allItems && !hasActiveFilter ? bundle.summary.totalPrimary : filtered.length}{" "}
            {labels.showingMid} {bundle.summary.totalPrimary} {labels.showingSuffix}
            {loadingAll ? " …" : ""}
          </p>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              ensureAllItems();
              setSearch(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder={labels.searchPlaceholder}
            aria-label={labels.searchPlaceholder}
            className="min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-[var(--p-fg)] focus:border-[var(--p-purple)] focus:outline-none"
          />
          <select
            value={financeFilter}
            onChange={(e) => {
              ensureAllItems();
              setFinanceFilter(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label={labels.allFinance}
            className="min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-[var(--p-fg)]"
          >
            <option value="all">{labels.allFinance}</option>
            {labels.financeOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select
            value={districtFilter}
            onChange={(e) => {
              ensureAllItems();
              setDistrictFilter(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label={labels.allDistricts}
            className="min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-[var(--p-fg)]"
          >
            <option value="all">{labels.allDistricts}</option>
            {bundle.districts.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.label} ({d.count})
              </option>
            ))}
          </select>
          <select
            value={sexFilter}
            onChange={(e) => {
              ensureAllItems();
              setSexFilter(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label={labels.allSexes}
            className="min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-[var(--p-fg)]"
          >
            <option value="all">{labels.allSexes}</option>
            {labels.sexOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          <div className="flex flex-wrap gap-x-4 gap-y-2 font-medium">
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={onlyEmiSec}
                onChange={(e) => {
                  ensureAllItems();
                  setOnlyEmiSec(e.target.checked);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="h-4 w-4 accent-[var(--p-purple)]"
              />
              {labels.toggleEmiSec}
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={onlyDegreeSec}
                onChange={(e) => {
                  ensureAllItems();
                  setOnlyDegreeSec(e.target.checked);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="h-4 w-4 accent-[var(--p-purple)]"
              />
              {labels.toggleDegreeSec}
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={onlyFreePrimary}
                onChange={(e) => {
                  ensureAllItems();
                  setOnlyFreePrimary(e.target.checked);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="h-4 w-4 accent-[var(--p-purple)]"
              />
              {labels.toggleFreePrimary}
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={onlyZeroExamP1}
                onChange={(e) => {
                  ensureAllItems();
                  setOnlyZeroExamP1(e.target.checked);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="h-4 w-4 accent-[var(--p-purple)]"
              />
              {labels.toggleZeroExamP1}
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[var(--p-secondary)]">{labels.sortLabel}</span>
            <select
              value={sortBy}
              onChange={(e) => {
                ensureAllItems();
                setSortBy(e.target.value as SortKey);
              }}
              aria-label={labels.sortLabel}
              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold"
            >
              {labels.sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={resetAll}
              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 font-semibold hover:border-[var(--p-fg)]"
            >
              {labels.resetBtn}
            </button>
          </div>
        </div>
      </section>

      {/* 3) 雙端貫通配對卡片列表 */}
      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-stone-300 bg-white p-8 text-center text-sm text-[var(--p-secondary)]">
          {labels.emptyState}
        </p>
      ) : (
        <section id="pathway-list" className="space-y-4">
          {shownItems.map((item) => {
            const typeBadgeCls =
              item.linkageType === "through-train"
                ? "bg-purple-100 text-purple-900 border-purple-300"
                : item.linkageType === "direct"
                  ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                  : "bg-stone-100 text-stone-800 border-stone-300";

            return (
              <article
                key={item.id}
                className="min-w-0 rounded-2xl border border-stone-300 bg-white p-4 sm:p-5"
              >
                {/* 頂部機制條 */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${typeBadgeCls}`}
                    >
                      {item.linkageLabel}
                    </span>
                    <span className="text-xs font-medium text-[var(--p-secondary)]">
                      {item.linkageRuleLabel}
                    </span>
                  </div>
                  {item.net && (
                    <a
                      href={localeHref(`/tools/school-net-map?net=${item.net}`, locale)}
                      className="rounded-full border border-stone-300 bg-stone-50 px-2.5 py-0.5 text-xs font-semibold hover:border-[var(--p-purple)]"
                    >
                      {labels.netPrefix} {item.net} {labels.netSuffix}
                      {item.netPartBTop3Pct2025 !== null
                        ? ` · ${labels.partBPrefix} ${item.netPartBTop3Pct2025}%`
                        : ""}
                    </a>
                  )}
                </div>

                {/* 雙欄：左邊小學入口 -> 右邊中學實證 */}
                <div className="mt-3.5 grid gap-4 lg:grid-cols-12">
                  {/* 小學端 */}
                  <div className="min-w-0 space-y-2 rounded-xl bg-stone-50 p-3.5 lg:col-span-5">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--p-secondary)]">
                      {labels.primarySectionLabel}
                    </p>
                    <h3 className="text-lg font-bold leading-snug">
                      <a
                        href={localeHref(`/schools/primary/${item.slug}`, locale)}
                        className={linkCls}
                      >
                        {item.name}
                      </a>
                    </h3>
                    <p className="text-xs text-[var(--p-secondary)]">
                      {item.districtLabel} · {item.kindLabel} · {item.sexLabel} ·{" "}
                      {item.langLabel}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1 text-xs tabular-nums">
                      <span className="rounded-md border border-stone-300 bg-white px-2 py-0.5 font-semibold">
                        {item.feeCertLabel || labels.freeGovAidedFee}
                      </span>
                      <span className="rounded-md border border-stone-300 bg-white px-2 py-0.5">
                        {getP1AssessSummary(item, labels)}
                      </span>
                    </div>
                    {item.reportSlug && (
                      <div className="pt-1 text-xs font-semibold">
                        <a
                          href={localeHref(`/reports/${item.reportSlug}`, locale)}
                          className="text-[var(--p-purple)] underline underline-offset-4"
                        >
                          {labels.primaryReportBtn} →
                        </a>
                      </div>
                    )}
                  </div>

                  {/* 中學端 */}
                  <div className="min-w-0 space-y-2.5 lg:col-span-7">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--p-secondary)]">
                      {labels.secondarySectionLabel} ({item.linkedSecondaries.length})
                    </p>
                    <div className="space-y-2.5">
                      {item.linkedSecondaries.map((sec, idx) => {
                        const moiBadgeCls =
                          sec.moiTier === "emi"
                            ? "bg-purple-100 text-purple-900 border-purple-300"
                            : sec.moiTier === "mix"
                              ? "bg-amber-50 text-amber-900 border-amber-300"
                              : "bg-stone-100 text-stone-700 border-stone-300";

                        return (
                          <div
                            key={`${item.id}-${sec.rawName}-${idx}`}
                            className="rounded-xl border border-stone-200 bg-stone-50/50 p-3 text-sm"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <div className="font-bold">
                                {sec.slug ? (
                                  <a
                                    href={localeHref(`/schools/secondary/${sec.slug}`, locale)}
                                    className={linkCls}
                                  >
                                    {sec.name}
                                  </a>
                                ) : (
                                  <span>{sec.name}</span>
                                )}
                              </div>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${moiBadgeCls}`}
                              >
                                {sec.moiLabel}
                              </span>
                            </div>

                            <p className="mt-1 text-xs text-[var(--p-secondary)] tabular-nums">
                              {sec.districtLabel} · {sec.kindLabel}
                              {sec.classes > 0 ? ` · ${sec.classes} ${labels.classesUnit}` : ""}
                              {" · "}
                              <span className="font-semibold text-[var(--p-purple)]">
                                {sec.outcomeScopeLabel}
                              </span>
                              {sec.cohortLabel ? ` (${sec.cohortLabel})` : ""}
                            </p>

                            {sec.resultSummaryLabel && (
                              <p className="mt-1.5 text-xs leading-relaxed text-[var(--p-fg)]">
                                {sec.resultSummaryLabel}
                              </p>
                            )}

                            {(sec.reportSlug || sec.interviewGuideSlug) && (
                              <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold">
                                {sec.reportSlug && (
                                  <a
                                    href={localeHref(`/reports/${sec.reportSlug}`, locale)}
                                    className="text-[var(--p-purple)] underline underline-offset-4"
                                  >
                                    {labels.secondaryReportBtn} →
                                  </a>
                                )}
                                {sec.interviewGuideSlug && (
                                  <a
                                    href={localeHref(`/blog/${sec.interviewGuideSlug}`, locale)}
                                    className={linkCls}
                                  >
                                    {labels.interviewGuideBtn} →
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
          {(filtered.length > shownItems.length ||
            (!allItems && !hasActiveFilter && bundle.summary.totalPrimary > shownItems.length)) && (
            <div className="flex flex-wrap items-center gap-3 pt-2 text-sm">
              <button
                type="button"
                onClick={() => {
                  ensureAllItems();
                  setVisibleCount((n) => n + PAGE_SIZE);
                }}
                className="cursor-pointer rounded-xl border border-stone-400 bg-white px-4 py-2 font-semibold hover:border-[var(--p-fg)]"
              >
                + {PAGE_SIZE} {labels.schoolsUnit}
              </button>
              <button
                type="button"
                onClick={() => {
                  ensureAllItems();
                  setVisibleCount(bundle.summary.totalPrimary);
                }}
                className="cursor-pointer px-2 py-2 font-semibold underline underline-offset-4 decoration-[var(--p-purple)]"
              >
                {labels.typeAllLabel} ({!allItems && !hasActiveFilter ? bundle.summary.totalPrimary : filtered.length})
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { AddressLookupResponse } from "@/app/api/address-school-net/route";
import type {
  NetSvgFeature,
  RegionKey,
  SchoolNetMapBundle,
} from "@/lib/school-net-lookup";
import { localeHref, type Locale } from "@/lib/i18n";

export type SchoolNetMapLabels = {
  searchTitle: string;
  searchPlaceholder: string;
  searchButton: string;
  searching: string;
  presetsLabel: string;
  presets: string[];
  alsResultTitle: string;
  alsCoordsLabel: string;
  alsMappedNetLabel: string;
  alsDistrictLabel: string;
  alsEmpty: string;
  alsError: string;
  otherCandidatesLabel: string;
  localEstateTitle: string;
  localEstateLinkText: string;
  zoomFullHk: string;
  zoomUrbanCore: string;
  colorByRate: string;
  colorByCount: string;
  legendRate: string[];
  legendCount: string[];
  noStatsLabel: string;
  quickPickerTitle: string;
  regions: Record<RegionKey, string>;
  netPrefix: string;
  netSuffix: string;
  schoolsUnit: string;
  quotaPrefix: string;
  quotaSuffix: string;
  metricSchools: string;
  metricRate2025: string;
  metricRate2024Prefix: string;
  metricTotal2025: string;
  metricDiscretionaryPrefix: string;
  metricCentralPrefix: string;
  deepAnalysisLink: string;
  allocationListLink: string;
  simulatorLink: string;
  estatesTitle: string;
  noEstatesNote: string;
  schoolsTitle: string;
  reportTag: string;
  viewSchoolTag: string;
  hoveredNetPrefix: string;
  mapAriaLabel: string;
  focusResultNetBtn: string;
  disclaimerNote: string;
};

type ZoomMode = "hk" | "core";
type ColorMode = "rate" | "count";

const URBAN_CORE_NETS = new Set([
  11, 12, 14, 16, 18, 31, 32, 34, 35, 40, 41, 43, 45, 46, 48,
]);

function getFeatureFill(
  feat: NetSvgFeature,
  colorMode: ColorMode,
  isSelected: boolean,
): string {
  if (isSelected) return "#5b21b6";
  if (colorMode === "rate") {
    const r = feat.partBHomeTop3Rate2025;
    if (r === null) return "#e7e5e4";
    if (r >= 78) return "#86efac"; // 寬鬆（高首三志願比率）
    if (r >= 70) return "#fde68a"; // 中等偏鬆
    if (r >= 62) return "#fdba74"; // 偏緊
    return "#fca5a5"; // 競爭較緊
  }
  const c = feat.schoolCount;
  if (c >= 18) return "#6ee7b7";
  if (c >= 13) return "#a7f3d0";
  if (c >= 9) return "#ddd6fe";
  return "#e7e5e4";
}

export default function SchoolNetMapClient({
  mapBundle,
  locale,
  labels,
  defaultNet = 41,
}: {
  mapBundle: SchoolNetMapBundle;
  locale: Locale;
  labels: SchoolNetMapLabels;
  defaultNet?: number;
}) {
  const [selectedNet, setSelectedNet] = useState<number>(defaultNet);
  const [hoveredNet, setHoveredNet] = useState<number | null>(null);
  const [zoomMode, setZoomMode] = useState<ZoomMode>("hk");
  const [colorMode, setColorMode] = useState<ColorMode>("rate");

  const [query, setQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [lookupResult, setLookupResult] =
    useState<AddressLookupResponse | null>(null);
  const [lookupError, setLookupError] = useState<string>("");

  async function runLookup(rawQuery: string) {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    setLoading(true);
    setLookupError("");
    try {
      const res = await fetch(
        `/api/address-school-net?q=${encodeURIComponent(trimmed)}&locale=${locale}`,
      );
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as AddressLookupResponse;
      setLookupResult(data);

      const detectedNet =
        data.alsPrimary?.nets[0] ??
        (data.localEstateMatches[0]?.nets[0]
          ? Number(data.localEstateMatches[0].nets[0])
          : null);
      if (detectedNet && mapBundle.detailsByNet[detectedNet]) {
        setSelectedNet(detectedNet);
        if (zoomMode === "core" && !URBAN_CORE_NETS.has(detectedNet)) {
          setZoomMode("hk");
        }
      }
    } catch {
      setLookupError(labels.alsError);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const netParam = Number(params.get("net"));
    if (netParam && mapBundle.detailsByNet[netParam]) {
      setSelectedNet(netParam);
      if (URBAN_CORE_NETS.has(netParam)) {
        setZoomMode("core");
      }
    }
    const qParam = params.get("q");
    if (qParam && qParam.trim()) {
      void runLookup(qParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const detail = mapBundle.detailsByNet[selectedNet];
  const hoveredFeature = useMemo(
    () => mapBundle.nets.find((n) => n.net === hoveredNet) ?? null,
    [hoveredNet, mapBundle.nets],
  );

  const groupedNets = useMemo(() => {
    const groups: Record<RegionKey, NetSvgFeature[]> = {
      hk: [],
      kln: [],
      nt: [],
    };
    for (const item of mapBundle.nets) {
      groups[item.region].push(item);
    }
    return groups;
  }, [mapBundle.nets]);

  const activeViewBox =
    zoomMode === "core" ? mapBundle.coreViewBox : mapBundle.viewBox;
  const labelFontSize = zoomMode === "core" ? 7.2 : 12.5;
  const strokeWidth = zoomMode === "core" ? 0.8 : 1.3;
  const selectedStrokeWidth = zoomMode === "core" ? 1.8 : 2.6;

  const pinPoint = lookupResult?.alsPrimary?.svgPoint ?? null;
  const pinRadius = zoomMode === "core" ? 4.2 : 7.5;

  const linkCls = "underline underline-offset-4 decoration-[var(--p-purple)]";

  return (
    <div className="space-y-6">
      {/* 1) 地址／屋苑實時查詢欄 */}
      <section className="rounded-2xl border border-stone-300 bg-[var(--p-card)] p-4 sm:p-5">
        <h2 className="text-base font-bold">{labels.searchTitle}</h2>
        <form
          className="mt-3 flex flex-col gap-2.5 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            void runLookup(query);
          }}
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            aria-label={labels.searchTitle}
            className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[var(--p-fg)] focus:border-[var(--p-purple)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="shrink-0 rounded-xl bg-[var(--p-fg)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? labels.searching : labels.searchButton}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--p-secondary)]">
            {labels.presetsLabel}
          </span>
          {labels.presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => void runLookup(preset)}
              className="rounded-full border border-stone-300 bg-white px-3 py-1 font-medium text-[var(--p-fg)] transition hover:border-[var(--p-purple)]"
            >
              {preset}
            </button>
          ))}
        </div>

        {lookupError && (
          <p className="mt-3 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-900">
            {lookupError}
          </p>
        )}

        {lookupResult && (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {/* 官方 ALS 座標定位結果 */}
            <div className="min-w-0 rounded-xl border border-stone-300 bg-white p-3.5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-[var(--p-fg)]">
                  {labels.alsResultTitle}
                </strong>
                {lookupResult.alsPrimary?.nets[0] && (
                  <button
                    type="button"
                    onClick={() => {
                      const n = lookupResult.alsPrimary!.nets[0];
                      setSelectedNet(n);
                      if (zoomMode === "core" && !URBAN_CORE_NETS.has(n)) {
                        setZoomMode("hk");
                      }
                    }}
                    className="rounded-full bg-[var(--p-purple)] px-2.5 py-0.5 text-xs font-semibold text-white"
                  >
                    {labels.netPrefix} {lookupResult.alsPrimary.nets[0]}{" "}
                    {labels.netSuffix}
                  </button>
                )}
              </div>

              {lookupResult.alsPrimary ? (
                <div className="mt-2 space-y-1.5">
                  <p className="font-semibold text-[var(--p-fg)]">
                    {lookupResult.alsPrimary.displayAddress}
                  </p>
                  <p className="text-xs text-[var(--p-secondary)]">
                    {labels.alsDistrictLabel}
                    {lookupResult.alsPrimary.district || "—"} ·{" "}
                    {labels.alsCoordsLabel} (
                    {lookupResult.alsPrimary.easting},{" "}
                    {lookupResult.alsPrimary.northing})
                  </p>
                  <p className="text-xs">
                    <span className="text-[var(--p-secondary)]">
                      {labels.alsMappedNetLabel}
                    </span>
                    <strong className="text-[var(--p-purple)]">
                      {lookupResult.alsPrimary.nets.length > 0
                        ? lookupResult.alsPrimary.nets
                            .map((n) => `${labels.netPrefix} ${n}`)
                            .join(" / ")
                        : "—"}
                    </strong>
                  </p>
                  {lookupResult.alsCandidates.length > 1 && (
                    <div className="pt-1 text-xs text-[var(--p-secondary)]">
                      <span>{labels.otherCandidatesLabel}</span>
                      {lookupResult.alsCandidates.slice(1).map((c, idx) => (
                        <button
                          key={`${c.displayAddress}-${idx}`}
                          type="button"
                          onClick={() => {
                            if (c.nets[0]) setSelectedNet(c.nets[0]);
                          }}
                          className="mr-2 underline"
                        >
                          {c.displayAddress} (
                          {c.nets.join("/") || "—"})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-xs text-[var(--p-secondary)]">
                  {lookupResult.alsStatus === "error"
                    ? `${labels.alsError} (${lookupResult.alsError ?? ""})`
                    : labels.alsEmpty}
                </p>
              )}
            </div>

            {/* 本地已核驗屋苑庫比對 */}
            <div className="min-w-0 rounded-xl border border-stone-300 bg-white p-3.5 text-sm">
              <strong className="text-[var(--p-fg)]">
                {labels.localEstateTitle}
              </strong>
              {lookupResult.localEstateMatches.length > 0 ? (
                <ul className="mt-2 space-y-2">
                  {lookupResult.localEstateMatches.map((m) => (
                    <li
                      key={m.slug}
                      className="rounded-lg bg-stone-50 px-2.5 py-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <a
                          href={localeHref(`/estates/${m.slug}`, locale)}
                          className={`font-semibold ${linkCls}`}
                        >
                          {m.name} ({m.english})
                        </a>
                        <span className="font-semibold text-[var(--p-purple)]">
                          {m.nets
                            .map((n) => `${labels.netPrefix} ${n}`)
                            .join(" / ")}
                        </span>
                      </div>
                      <p className="mt-1 text-[var(--p-secondary)]">
                        {m.summary}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-[var(--p-secondary)]">
                  {labels.noEstatesNote}
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 2) 主體雙欄：互動式 36 校網 SVG 地圖 ＋ 選定校網實證面板 */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* 左側地圖與快速按鈕 */}
        <section className="min-w-0 space-y-4 lg:col-span-7">
          {/* 地圖控制列 */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-300 bg-[var(--p-card)] p-3 text-xs">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setZoomMode("hk")}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  zoomMode === "hk"
                    ? "bg-[var(--p-fg)] text-white"
                    : "border border-stone-300 bg-white text-[var(--p-fg)]"
                }`}
              >
                {labels.zoomFullHk}
              </button>
              <button
                type="button"
                onClick={() => setZoomMode("core")}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  zoomMode === "core"
                    ? "bg-[var(--p-fg)] text-white"
                    : "border border-stone-300 bg-white text-[var(--p-fg)]"
                }`}
              >
                {labels.zoomUrbanCore}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setColorMode("rate")}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  colorMode === "rate"
                    ? "bg-[var(--p-purple)] text-white"
                    : "border border-stone-300 bg-white text-[var(--p-fg)]"
                }`}
              >
                {labels.colorByRate}
              </button>
              <button
                type="button"
                onClick={() => setColorMode("count")}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  colorMode === "count"
                    ? "bg-[var(--p-purple)] text-white"
                    : "border border-stone-300 bg-white text-[var(--p-fg)]"
                }`}
              >
                {labels.colorByCount}
              </button>
            </div>
          </div>

          {/* 圖例與即時懸停資訊條 */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--p-secondary)]">
            <div className="flex flex-wrap items-center gap-3">
              {(colorMode === "rate"
                ? [
                    { color: "#86efac", text: labels.legendRate[0] },
                    { color: "#fde68a", text: labels.legendRate[1] },
                    { color: "#fdba74", text: labels.legendRate[2] },
                    { color: "#fca5a5", text: labels.legendRate[3] },
                  ]
                : [
                    { color: "#6ee7b7", text: labels.legendCount[0] },
                    { color: "#a7f3d0", text: labels.legendCount[1] },
                    { color: "#ddd6fe", text: labels.legendCount[2] },
                    { color: "#e7e5e4", text: labels.legendCount[3] },
                  ]
              ).map((item) => (
                <span key={item.text} className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-3 w-3 rounded-sm border border-stone-400"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.text}
                </span>
              ))}
            </div>
            <span className="font-medium text-[var(--p-fg)] tabular-nums">
              {hoveredFeature
                ? `${labels.hoveredNetPrefix} ${hoveredFeature.net} · ${hoveredFeature.schoolCount} ${labels.schoolsUnit} · ${
                    hoveredFeature.partBHomeTop3Rate2025 !== null
                      ? `${hoveredFeature.partBHomeTop3Rate2025}%`
                      : labels.noStatsLabel
                  }`
                : `${labels.netPrefix} ${selectedNet} ${labels.netSuffix}`}
            </span>
          </div>

          {/* SVG 地圖畫布 */}
          <div className="overflow-hidden rounded-2xl border border-stone-300 bg-[#eff4f7] shadow-sm">
            <svg
              viewBox={activeViewBox}
              role="img"
              aria-label={labels.mapAriaLabel}
              className="block h-auto w-full select-none"
            >
              {mapBundle.nets.map((feat) => {
                const isSelected = feat.net === selectedNet;
                const isHovered = feat.net === hoveredNet;
                const fill = getFeatureFill(feat, colorMode, isSelected);
                return (
                  <path
                    key={feat.net}
                    d={feat.d}
                    fill={fill}
                    fillRule="evenodd"
                    fillOpacity={isSelected ? 0.92 : isHovered ? 0.9 : 0.78}
                    stroke={isSelected ? "#1c1917" : "#44403c"}
                    strokeWidth={isSelected ? selectedStrokeWidth : strokeWidth}
                    className="cursor-pointer transition-opacity focus:outline-none"
                    tabIndex={0}
                    role="button"
                    aria-label={`${labels.netPrefix} ${feat.net} (${feat.area})`}
                    onClick={() => setSelectedNet(feat.net)}
                    onMouseEnter={() => setHoveredNet(feat.net)}
                    onMouseLeave={() => setHoveredNet(null)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedNet(feat.net);
                      }
                    }}
                  />
                );
              })}

              {/* 校網編號標籤 */}
              {mapBundle.nets.map((feat) => {
                const isSelected = feat.net === selectedNet;
                return (
                  <text
                    key={`lbl-${feat.net}`}
                    x={feat.cx}
                    y={feat.cy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={labelFontSize}
                    fontWeight={isSelected ? 800 : 700}
                    fill={isSelected ? "#ffffff" : "#1c1917"}
                    stroke={isSelected ? "#4c1d95" : "#ffffff"}
                    strokeWidth={zoomMode === "core" ? 1.8 : 2.8}
                    paintOrder="stroke"
                    className="pointer-events-none"
                  >
                    {feat.net}
                  </text>
                );
              })}

              {/* 地址查詢定位標記 */}
              {pinPoint && (
                <g className="pointer-events-none">
                  <circle
                    cx={pinPoint.x}
                    cy={pinPoint.y}
                    r={pinRadius * 1.9}
                    fill="#dc2626"
                    fillOpacity={0.22}
                  />
                  <circle
                    cx={pinPoint.x}
                    cy={pinPoint.y}
                    r={pinRadius}
                    fill="#dc2626"
                    stroke="#ffffff"
                    strokeWidth={zoomMode === "core" ? 1.4 : 2.2}
                  />
                </g>
              )}
            </svg>
          </div>

          {/* 36 校網分區快速點選器（手機友善） */}
          <div className="rounded-2xl border border-stone-300 bg-[var(--p-card)] p-4">
            <h3 className="text-sm font-bold">{labels.quickPickerTitle}</h3>
            <div className="mt-3 space-y-3">
              {(["hk", "kln", "nt"] as RegionKey[]).map((region) => (
                <div key={region}>
                  <p className="mb-1.5 text-xs font-semibold text-[var(--p-secondary)]">
                    {labels.regions[region]}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {groupedNets[region].map((item) => {
                      const active = item.net === selectedNet;
                      return (
                        <button
                          key={item.net}
                          type="button"
                          onClick={() => {
                            setSelectedNet(item.net);
                            if (
                              zoomMode === "core" &&
                              !URBAN_CORE_NETS.has(item.net)
                            ) {
                              setZoomMode("hk");
                            }
                          }}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums transition ${
                            active
                              ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-white"
                              : "border-stone-300 bg-white text-[var(--p-fg)] hover:border-[var(--p-purple)]"
                          }`}
                        >
                          {item.net}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 右側選定校網實證與學校名單面板 */}
        <aside className="min-w-0 space-y-4 lg:col-span-5">
          {detail && (
            <div className="rounded-2xl border-2 border-[var(--p-fg)] bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif text-2xl font-bold">
                  {labels.netPrefix} {detail.net} {labels.netSuffix}
                </h2>
                <span className="rounded-full border border-stone-300 bg-stone-50 px-2.5 py-0.5 text-xs font-medium">
                  {labels.regions[detail.region]}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[var(--p-secondary)]">
                {detail.area}
              </p>

              {/* 核心統計卡 */}
              <dl className="mt-4 grid grid-cols-2 gap-2.5 text-sm tabular-nums sm:grid-cols-3">
                <div className="rounded-xl bg-stone-50 p-3">
                  <dt className="text-xs text-[var(--p-secondary)]">
                    {labels.metricSchools}
                  </dt>
                  <dd className="mt-1 text-lg font-bold">
                    {detail.schoolCount} {labels.schoolsUnit}
                  </dd>
                  <dd className="text-[11px] text-[var(--p-secondary)]">
                    {labels.quotaPrefix} {detail.totalDiscretionaryQuota}{" "}
                    {labels.quotaSuffix}
                  </dd>
                </div>

                <div className="rounded-xl bg-stone-50 p-3">
                  <dt className="text-xs text-[var(--p-secondary)]">
                    {labels.metricRate2025}
                  </dt>
                  <dd className="mt-1 text-lg font-bold text-[var(--p-purple)]">
                    {detail.stats2025
                      ? `${detail.stats2025.partBHomeTop3Rate}%`
                      : "—"}
                  </dd>
                  <dd className="text-[11px] text-[var(--p-secondary)]">
                    {detail.stats2024
                      ? `${labels.metricRate2024Prefix} ${detail.stats2024.partBHomeTop3Rate}%`
                      : labels.noStatsLabel}
                  </dd>
                </div>

                <div className="col-span-2 rounded-xl bg-stone-50 p-3 sm:col-span-1">
                  <dt className="text-xs text-[var(--p-secondary)]">
                    {labels.metricTotal2025}
                  </dt>
                  <dd className="mt-1 text-lg font-bold">
                    {detail.stats2025 ? detail.stats2025.totalAllocated : "—"}
                  </dd>
                  {detail.stats2025 && (
                    <dd className="text-[11px] text-[var(--p-secondary)]">
                      {labels.metricDiscretionaryPrefix}
                      {detail.stats2025.discretionarySubtotal} /{" "}
                      {labels.metricCentralPrefix}
                      {detail.stats2025.centralSubtotal}
                    </dd>
                  )}
                </div>
              </dl>

              {/* 工具與深度攻略導流按鈕 */}
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                {detail.articleSlug && (
                  <a
                    href={localeHref(`/blog/${detail.articleSlug}`, locale)}
                    className="rounded-lg bg-[var(--p-purple)] px-3 py-1.5 text-white hover:opacity-90"
                  >
                    {labels.deepAnalysisLink}
                  </a>
                )}
                <a
                  href={localeHref("/lists/p1-allocation-2025", locale)}
                  className="rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-[var(--p-fg)] hover:border-[var(--p-fg)]"
                >
                  {labels.allocationListLink}
                </a>
                <a
                  href={localeHref(`/tools/p1-simulator?net=${detail.net}`, locale)}
                  className="rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-[var(--p-fg)] hover:border-[var(--p-fg)]"
                >
                  {labels.simulatorLink}
                </a>
              </div>

              {/* 本網已核驗屋苑 */}
              <div className="mt-5 border-t border-stone-200 pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--p-secondary)]">
                  {labels.estatesTitle} ({detail.estates.length})
                </h3>
                {detail.estates.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {detail.estates.slice(0, 14).map((est) => (
                      <a
                        key={est.slug}
                        href={localeHref(`/estates/${est.slug}`, locale)}
                        className="rounded-md border border-stone-200 bg-stone-50 px-2 py-0.5 text-xs hover:border-[var(--p-purple)]"
                      >
                        {est.name}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-[var(--p-secondary)]">
                    {labels.noEstatesNote}
                  </p>
                )}
              </div>

              {/* 2027/28 官津小學完整名冊 */}
              <div className="mt-5 border-t border-stone-200 pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--p-secondary)]">
                  {labels.schoolsTitle} ({detail.schools.length})
                </h3>
                <ul className="mt-2.5 max-h-[420px] divide-y divide-stone-200 overflow-y-auto pr-1 text-sm">
                  {detail.schools.map((sch) => (
                    <li key={sch.no} className="py-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                        <div className="min-w-0 font-semibold">
                          {sch.slug ? (
                            <a
                              href={localeHref(`/schools/primary/${sch.slug}`, locale)}
                              className={linkCls}
                            >
                              {sch.name}
                            </a>
                          ) : (
                            <span>{sch.name}</span>
                          )}
                        </div>
                        <span className="shrink-0 text-xs text-[var(--p-secondary)] tabular-nums">
                          {sch.finance} · {sch.gender} · {labels.quotaPrefix}{" "}
                          {sch.quota}
                        </span>
                      </div>
                      {(sch.throughTrain || sch.reportSlug) && (
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                          {sch.throughTrain && (
                            <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[var(--p-secondary)]">
                              {sch.throughTrain}
                            </span>
                          )}
                          {sch.reportSlug && (
                            <a
                              href={localeHref(
                                `/reports/${sch.reportSlug}`,
                                locale,
                              )}
                              className="font-semibold text-[var(--p-purple)] underline"
                            >
                              {labels.reportTag}
                            </a>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <p className="text-xs leading-relaxed text-[var(--p-secondary)]">
            {labels.disclaimerNote}
          </p>
        </aside>
      </div>
    </div>
  );
}

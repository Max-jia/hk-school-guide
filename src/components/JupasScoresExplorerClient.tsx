"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  JUPAS_SCORES_CSV_PATH,
  JUPAS_UNIVERSITY_IDS,
  PROGRAMME_SEARCH_SYNONYMS,
  formatScoreNum,
  getPrimaryScore,
  uniWarningText,
  type JupasProgrammeScore,
  type JupasUniversityId,
} from "@/lib/jupas-scores";
import type { UiLocale } from "@/lib/dse-jupas";
import { trackToolEvent } from "@/lib/analytics";

type UniSummary = {
  id: JupasUniversityId;
  shortEn: string;
  label: string;
  totalProgrammes: number;
  primaryMetric: "median" | "mean";
};

type Props = {
  locale: UiLocale;
  programmes: JupasProgrammeScore[];
  universities: UniSummary[];
  lockedUniversity?: JupasUniversityId;
};

type Copy = {
  allUnis: string;
  searchPlaceholder: string;
  allFaculties: string;
  numericOnly: string;
  sortLabel: string;
  sortCode: string;
  sortHighLow: string;
  sortLowHigh: string;
  sortLockedHint: string;
  crossUniBanner: string;
  showingPrefix: string;
  showingSuffix: string;
  resetBtn: string;
  downloadCsv: string;
  compareTitle: string;
  compareClear: string;
  compareCrossWarn: string;
  compareMaxHint: string;
  colCode: string;
  colProg: string;
  colScale: string;
  colPrimary: string;
  colExtra: string;
  colAction: string;
  scaleBonus: string;
  scaleStd: string;
  metricMean: string;
  metricMedian: string;
  metricUq: string;
  metricLq: string;
  metricMax: string;
  btnDetails: string;
  btnHide: string;
  btnCompareAdd: string;
  btnCompareAdded: string;
  lblFaculty: string;
  lblFormula: string;
  lblWeight26: string;
  lblWeight27: string;
  lblMinReq27: string;
  lblPrefSubj: string;
  lblMedGrades: string;
  lblLqGrades: string;
  lblRemarks: string;
  lblOfficialPdf: string;
  lblUniPage: string;
  statusNew: string;
  statusInsuff: string;
  statusNA: string;
  emptyState: string;
};

const COPY: Record<UiLocale, Copy> = {
  tc: {
    allUnis: "全部八大",
    searchPlaceholder: "搜尋課程名稱或 JUPAS 編號（例：JS6456、醫學、AI、Law、放射）",
    allFaculties: "全部學院／學部",
    numericOnly: "只看已公布數值",
    sortLabel: "排序：",
    sortCode: "按大學及編號",
    sortHighLow: "主指標由高至低",
    sortLowHigh: "主指標由低至高",
    sortLockedHint: "選定單一大學後可按同校分數排序",
    crossUniBanner:
      "跨校防誤讀提醒：八大換分制與加權基數不同（理大總分約 150–350，浸大公布 Mean 均分，中大醫學保留 7 分制）。跨校總覽預設不按分數排序，請點入單校或按公式解讀。",
    showingPrefix: "顯示 ",
    showingSuffix: " 門課程",
    resetBtn: "重設篩選",
    downloadCsv: "下載 2026 八大匯總 CSV",
    compareTitle: "並排對比（最多 4 門）：",
    compareClear: "清空對比",
    compareCrossWarn:
      "所選課程來自不同大學，換分制或加權權重可能不同，切勿直接比較絕對總分高低。",
    compareMaxHint: "最多可同時對比 4 門課程。",
    colCode: "編號",
    colProg: "課程名稱（官方英文）",
    colScale: "換分制",
    colPrimary: "主要參考分",
    colExtra: "分位數／均分",
    colAction: "操作",
    scaleBonus: "8.5 加分制",
    scaleStd: "7 分制",
    metricMean: "均分 Mean",
    metricMedian: "中位數 M",
    metricUq: "UQ",
    metricLq: "LQ",
    metricMax: "上限",
    btnDetails: "詳情",
    btnHide: "收起",
    btnCompareAdd: "對比",
    btnCompareAdded: "已加入",
    lblFaculty: "學院／學部",
    lblFormula: "官方計分公式",
    lblWeight26: "2026 科目比重",
    lblWeight27: "2027 科目比重",
    lblMinReq27: "2027 最低入學要求",
    lblPrefSubj: "偏好科目／平均等級",
    lblMedGrades: "中位數單科參考",
    lblLqGrades: "下四分位單科參考",
    lblRemarks: "備註",
    lblOfficialPdf: "查看官方 PDF 原文 ↗",
    lblUniPage: "該校專頁 →",
    statusNew: "2027 新課程（暫無往屆分數）",
    statusInsuff: "官方未提供參考數據",
    statusNA: "不適用／暫無公布",
    emptyState: "找不到符合條件的課程，請試改搜尋關鍵字或重設篩選。",
  },
  sc: {
    allUnis: "全部八大",
    searchPlaceholder: "搜索课程名称或 JUPAS 编号（例：JS6456、医学、AI、Law、放射）",
    allFaculties: "全部学院／学部",
    numericOnly: "只看已公布数值",
    sortLabel: "排序：",
    sortCode: "按大学及编号",
    sortHighLow: "主指标由高至低",
    sortLowHigh: "主指标由低至高",
    sortLockedHint: "选定单一大学后可按同校分数排序",
    crossUniBanner:
      "跨校防误读提醒：八大换分制与加权基数不同（理大总分约 150–350，浸大公布 Mean 均分，中大医学保留 7 分制）。跨校总览默认不按分数排序，请点入单校或按公式解读。",
    showingPrefix: "显示 ",
    showingSuffix: " 门课程",
    resetBtn: "重设筛选",
    downloadCsv: "下载 2026 八大汇总 CSV",
    compareTitle: "并排对比（最多 4 门）：",
    compareClear: "清空对比",
    compareCrossWarn:
      "所选课程来自不同大学，换分制或加权权重可能不同，切勿直接比较绝对总分高低。",
    compareMaxHint: "最多可同时对比 4 门课程。",
    colCode: "编号",
    colProg: "课程名称（官方英文）",
    colScale: "换分制",
    colPrimary: "主要参考分",
    colExtra: "分位数／均分",
    colAction: "操作",
    scaleBonus: "8.5 加分制",
    scaleStd: "7 分制",
    metricMean: "均分 Mean",
    metricMedian: "中位数 M",
    metricUq: "UQ",
    metricLq: "LQ",
    metricMax: "上限",
    btnDetails: "详情",
    btnHide: "收起",
    btnCompareAdd: "对比",
    btnCompareAdded: "已加入",
    lblFaculty: "学院／学部",
    lblFormula: "官方计分公式",
    lblWeight26: "2026 科目比重",
    lblWeight27: "2027 科目比重",
    lblMinReq27: "2027 最低入学要求",
    lblPrefSubj: "偏好科目／平均等级",
    lblMedGrades: "中位数单科参考",
    lblLqGrades: "下四分位单科参考",
    lblRemarks: "备注",
    lblOfficialPdf: "查看官方 PDF 原文 ↗",
    lblUniPage: "该校专页 →",
    statusNew: "2027 新课程（暂无往届分数）",
    statusInsuff: "官方未提供参考数据",
    statusNA: "不适用／暂无公布",
    emptyState: "找不到符合条件的课程，请尝试修改搜索关键词或重设筛选。",
  },
  en: {
    allUnis: "All 8 UGC",
    searchPlaceholder: "Search programme or JUPAS code (e.g. JS6456, Medicine, AI, Law, Radiography)",
    allFaculties: "All Faculties / Schools",
    numericOnly: "Published scores only",
    sortLabel: "Sort:",
    sortCode: "University & Code",
    sortHighLow: "Primary score (High → Low)",
    sortLowHigh: "Primary score (Low → High)",
    sortLockedHint: "Select one university to sort by score",
    crossUniBanner:
      "Cross-university caution: Scales and weightings differ across UGC universities (PolyU multiplies into ~150–350, HKBU publishes weighted Mean, CUHK MBChB retains 7-pt). Score sorting is enabled only within a single university.",
    showingPrefix: "Showing ",
    showingSuffix: " programmes",
    resetBtn: "Reset",
    downloadCsv: "Download 2026 CSV (all 8 universities)",
    compareTitle: "Side-by-side compare (up to 4):",
    compareClear: "Clear",
    compareCrossWarn:
      "Selected programmes come from different universities with different scales/weightings — do not compare raw totals directly.",
    compareMaxHint: "You can compare up to 4 programmes at once.",
    colCode: "Code",
    colProg: "Programme Title (Official)",
    colScale: "Scale",
    colPrimary: "Primary Score",
    colExtra: "Range / Details",
    colAction: "Actions",
    scaleBonus: "8.5-pt",
    scaleStd: "7-pt",
    metricMean: "Mean",
    metricMedian: "Median",
    metricUq: "UQ",
    metricLq: "LQ",
    metricMax: "Max",
    btnDetails: "Details",
    btnHide: "Hide",
    btnCompareAdd: "Compare",
    btnCompareAdded: "Added",
    lblFaculty: "Faculty / School",
    lblFormula: "Official Score Formula",
    lblWeight26: "2026 Subject Weightings",
    lblWeight27: "2027 Subject Weightings",
    lblMinReq27: "2027 Min. Requirements",
    lblPrefSubj: "Preferred Subjects / Avg Level",
    lblMedGrades: "Median Subject Profile",
    lblLqGrades: "Lower Quartile Subject Profile",
    lblRemarks: "Remarks",
    lblOfficialPdf: "Official Source PDF ↗",
    lblUniPage: "University Page →",
    statusNew: "New for 2027 (no prior scores)",
    statusInsuff: "Insufficient reference data",
    statusNA: "Not available",
    emptyState: "No matching programmes found. Try another keyword or reset filters.",
  },
};

function statusLabel(p: JupasProgrammeScore, c: Copy): string {
  if (p.scoreStatus === "new_programme") return c.statusNew;
  if (p.scoreStatus === "insufficient_data") return c.statusInsuff;
  return c.statusNA;
}

function uniPageHref(id: JupasUniversityId, locale: UiLocale): string {
  if (locale === "en") return `/en/jupas-scores/${id}`;
  if (locale === "sc") return `/cn/jupas-scores/${id}`;
  return `/jupas-scores/${id}`;
}

export default function JupasScoresExplorerClient({
  locale,
  programmes,
  universities,
  lockedUniversity,
}: Props) {
  const c = COPY[locale];
  const [selectedUni, setSelectedUni] = useState<JupasUniversityId | "all">(
    lockedUniversity ?? "all",
  );
  const [selectedFaculty, setSelectedFaculty] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [numericOnly, setNumericOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"code" | "desc" | "asc">("code");
  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [compareCodes, setCompareCodes] = useState<string[]>([]);
  const [compareWarn, setCompareWarn] = useState(false);

  const activeUni: JupasUniversityId | "all" = lockedUniversity ?? selectedUni;
  const canSortByScore = activeUni !== "all";

  const uniMap = useMemo(() => {
    const m = new Map<JupasUniversityId, UniSummary>();
    for (const u of universities) m.set(u.id, u);
    return m;
  }, [universities]);

  const uniOrderIndex = useMemo(() => {
    const m = new Map<string, number>();
    JUPAS_UNIVERSITY_IDS.forEach((id, idx) => m.set(id, idx));
    return m;
  }, []);

  const facultyOptions = useMemo(() => {
    if (activeUni === "all") return [];
    const set = new Set<string>();
    for (const p of programmes) {
      if (p.universityId === activeUni && p.facultyEn) set.add(p.facultyEn);
    }
    return [...set];
  }, [programmes, activeUni]);

  const filtered = useMemo(() => {
    const qRaw = query.trim();
    const qLower = qRaw.toLowerCase();
    const expandedTerms: string[] = [];
    if (qLower) {
      expandedTerms.push(qLower);
      for (const [kw, syns] of Object.entries(PROGRAMME_SEARCH_SYNONYMS)) {
        if (qRaw.includes(kw) || kw.includes(qRaw)) {
          if (qRaw.length >= 2) expandedTerms.push(...syns);
        }
      }
    }

    const list = programmes.filter((p) => {
      if (activeUni !== "all" && p.universityId !== activeUni) return false;
      if (selectedFaculty !== "all" && p.facultyEn !== selectedFaculty) return false;
      if (numericOnly && p.scoreStatus !== "published") return false;
      if (expandedTerms.length) {
        const hay = `${p.code} ${p.nameEn} ${p.facultyEn} ${p.formulaEn} ${uniMap.get(p.universityId)?.shortEn ?? ""}`.toLowerCase();
        if (!expandedTerms.some((term) => hay.includes(term))) return false;
      }
      return true;
    });

    const sorted = [...list];
    const effectiveSort = canSortByScore ? sortBy : "code";
    sorted.sort((a, b) => {
      if (effectiveSort === "code") {
        const ua = uniOrderIndex.get(a.universityId) ?? 99;
        const ub = uniOrderIndex.get(b.universityId) ?? 99;
        if (ua !== ub) return ua - ub;
        return a.code.localeCompare(b.code);
      }
      const sa = getPrimaryScore(a);
      const sb = getPrimaryScore(b);
      if (sa === null && sb === null) return a.code.localeCompare(b.code);
      if (sa === null) return 1;
      if (sb === null) return -1;
      return effectiveSort === "desc" ? sb - sa : sa - sb;
    });
    return sorted;
  }, [programmes, activeUni, selectedFaculty, numericOnly, query, sortBy, canSortByScore, uniMap, uniOrderIndex]);

  const compareItems = useMemo(
    () =>
      compareCodes
        .map((code) => programmes.find((p) => p.code === code))
        .filter((p): p is JupasProgrammeScore => Boolean(p)),
    [compareCodes, programmes],
  );

  const compareIsCrossUni = useMemo(() => {
    const unis = new Set(compareItems.map((p) => p.universityId));
    return unis.size > 1;
  }, [compareItems]);

  const activeWarning = activeUni !== "all" ? uniWarningText(activeUni, locale) : null;

  function handleUniSwitch(next: JupasUniversityId | "all") {
    setSelectedUni(next);
    setSelectedFaculty("all");
    if (next === "all" && sortBy !== "code") setSortBy("code");
    trackToolEvent("jupas_scores_filter", { uni: next, locale });
  }

  function toggleCompare(code: string) {
    setCompareWarn(false);
    setCompareCodes((prev) => {
      if (prev.includes(code)) return prev.filter((x) => x !== code);
      if (prev.length >= 4) {
        setCompareWarn(true);
        return prev;
      }
      return [...prev, code];
    });
  }

  function handleReset() {
    if (!lockedUniversity) setSelectedUni("all");
    setSelectedFaculty("all");
    setQuery("");
    setNumericOnly(false);
    setSortBy("code");
  }

  return (
    <section className="mt-6 space-y-5" aria-label={c.colProg}>
      {/* 筛选控制面板 */}
      <div className="rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-4 sm:p-5">
        {!lockedUniversity && (
          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleUniSwitch("all")}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                activeUni === "all"
                  ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]"
                  : "border-[var(--p-gray-300)] bg-[var(--p-bg)] text-[var(--p-fg)] hover:bg-[var(--p-gray-200)]"
              }`}
            >
              {c.allUnis} ({programmes.length})
            </button>
            {universities.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => handleUniSwitch(u.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeUni === u.id
                    ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]"
                    : "border-[var(--p-gray-300)] bg-[var(--p-bg)] text-[var(--p-fg)] hover:bg-[var(--p-gray-200)]"
                }`}
              >
                {u.shortEn} ({u.totalProgrammes})
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.searchPlaceholder}
            className="w-full rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-3.5 py-2.5 text-sm text-[var(--p-fg)] placeholder:text-[var(--p-secondary)]"
          />

          {facultyOptions.length > 0 && (
            <select
              value={selectedFaculty}
              onChange={(e) => setSelectedFaculty(e.target.value)}
              aria-label={c.lblFaculty}
              className="rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-3 py-2.5 text-sm text-[var(--p-fg)] md:max-w-[230px]"
            >
              <option value="all">{c.allFaculties}</option>
              {facultyOptions.map((fac) => (
                <option key={fac} value={fac}>
                  {fac}
                </option>
              ))}
            </select>
          )}

          <select
            value={canSortByScore ? sortBy : "code"}
            disabled={!canSortByScore}
            onChange={(e) => setSortBy(e.target.value as "code" | "desc" | "asc")}
            aria-label={c.sortLabel}
            className="rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-3 py-2.5 text-sm text-[var(--p-fg)] disabled:opacity-60"
          >
            <option value="code">{c.sortCode}</option>
            <option value="desc">{c.sortHighLow}</option>
            <option value="asc">{c.sortLowHigh}</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--p-secondary)]">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[var(--p-fg)]">
              <input
                type="checkbox"
                checked={numericOnly}
                onChange={(e) => setNumericOnly(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              <span>{c.numericOnly}</span>
            </label>
            {!canSortByScore && <span>{c.sortLockedHint}</span>}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span>
              {c.showingPrefix}
              <strong className="text-[var(--p-fg)]">{filtered.length}</strong>
              {c.showingSuffix}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="underline underline-offset-4 hover:text-[var(--p-fg)]"
            >
              {c.resetBtn}
            </button>
            <a
              href={JUPAS_SCORES_CSV_PATH}
              download
              onClick={() => trackToolEvent("jupas_scores_csv_download", { locale, uni: activeUni })}
              className="rounded-lg border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-2.5 py-1 font-medium text-[var(--p-fg)] no-underline hover:bg-[var(--p-gray-200)]"
            >
              {c.downloadCsv}
            </a>
          </div>
        </div>
      </div>

      {/* 口径防误导横幅 */}
      {activeUni === "all" ? (
        <p className="m-0 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-6 text-[var(--p-fg)]">
          {c.crossUniBanner}
        </p>
      ) : activeWarning ? (
        <p className="m-0 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-6 text-[var(--p-fg)]">
          {activeWarning}
        </p>
      ) : null}

      {compareWarn && (
        <p className="m-0 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-[var(--p-fg)]">
          {c.compareMaxHint}
        </p>
      )}

      {/* 轻量并排对比面板 */}
      {compareItems.length > 0 && (
        <div className="rounded-2xl border border-[var(--p-fg)]/20 bg-[var(--p-bg)] p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="m-0 font-serif text-base font-bold">
              {c.compareTitle} {compareItems.length}/4
            </h3>
            <button
              type="button"
              onClick={() => {
                setCompareCodes([]);
                setCompareWarn(false);
              }}
              className="text-xs underline underline-offset-4"
            >
              {c.compareClear}
            </button>
          </div>
          {compareIsCrossUni && (
            <p className="mb-3 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-[var(--p-fg)]">
              {c.compareCrossWarn}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {compareItems.map((p) => {
              const u = uniMap.get(p.universityId);
              const primaryVal = getPrimaryScore(p);
              return (
                <div
                  key={p.code}
                  className="rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold">
                      {u?.shortEn} · {p.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.code)}
                      className="text-[var(--p-secondary)] hover:text-[var(--p-fg)]"
                      aria-label={`Remove ${p.code}`}
                    >
                      ×
                    </button>
                  </div>
                  <p className="m-0 mt-1 line-clamp-2 font-medium leading-5 text-[var(--p-fg)]">
                    {p.nameEn}
                  </p>
                  <p className="m-0 mt-2 font-mono text-sm font-bold text-[var(--p-fg)]">
                    {p.scoreStatus === "published"
                      ? `${p.universityId === "hkbu" ? c.metricMean : c.metricMedian}: ${formatScoreNum(primaryVal)}`
                      : statusLabel(p, c)}
                  </p>
                  <p className="m-0 mt-1 text-[var(--p-secondary)]">
                    {p.scaleType === "bonus_8_5" ? c.scaleBonus : c.scaleStd}
                    {p.lowerQuartile !== null ? ` · ${c.metricLq}: ${formatScoreNum(p.lowerQuartile)}` : ""}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 课程分数总表 */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-bg)]">
        <table className="w-full min-w-[740px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--p-gray-300)] bg-[var(--p-gray-100)] text-xs font-semibold text-[var(--p-secondary)]">
              <th className="px-3.5 py-3">{c.colCode}</th>
              <th className="px-3.5 py-3">{c.colProg}</th>
              <th className="px-3.5 py-3">{c.colScale}</th>
              <th className="px-3.5 py-3">{c.colPrimary}</th>
              <th className="px-3.5 py-3">{c.colExtra}</th>
              <th className="px-3.5 py-3 text-right">{c.colAction}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-[var(--p-secondary)]">
                  {c.emptyState}
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const u = uniMap.get(p.universityId);
                const isExpanded = expandedCode === p.code;
                const isCompared = compareCodes.includes(p.code);
                const primaryVal = getPrimaryScore(p);
                const primaryLabel =
                  p.universityId === "hkbu" ? c.metricMean : c.metricMedian;

                const extraParts: string[] = [];
                if (p.highestAttainable !== null)
                  extraParts.push(`${c.metricMax} ${formatScoreNum(p.highestAttainable)}`);
                if (p.upperQuartile !== null)
                  extraParts.push(`${c.metricUq} ${formatScoreNum(p.upperQuartile)}`);
                if (p.lowerQuartile !== null)
                  extraParts.push(`${c.metricLq} ${formatScoreNum(p.lowerQuartile)}`);
                if (p.universityId === "polyu" && p.mean !== null)
                  extraParts.push(`${c.metricMean} ${formatScoreNum(p.mean)}`);

                return (
                  <FragmentRow
                    key={p.code}
                    p={p}
                    u={u}
                    c={c}
                    locale={locale}
                    isExpanded={isExpanded}
                    isCompared={isCompared}
                    primaryVal={primaryVal}
                    primaryLabel={primaryLabel}
                    extraText={extraParts.join(" · ")}
                    lockedUniversity={lockedUniversity}
                    onToggleExpand={() =>
                      setExpandedCode(isExpanded ? null : p.code)
                    }
                    onToggleCompare={() => toggleCompare(p.code)}
                  />
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function FragmentRow({
  p,
  u,
  c,
  locale,
  isExpanded,
  isCompared,
  primaryVal,
  primaryLabel,
  extraText,
  lockedUniversity,
  onToggleExpand,
  onToggleCompare,
}: {
  p: JupasProgrammeScore;
  u: UniSummary | undefined;
  c: Copy;
  locale: UiLocale;
  isExpanded: boolean;
  isCompared: boolean;
  primaryVal: number | null;
  primaryLabel: string;
  extraText: string;
  lockedUniversity?: JupasUniversityId;
  onToggleExpand: () => void;
  onToggleCompare: () => void;
}) {
  return (
    <>
      <tr
        id={p.code}
        className="border-b border-[var(--p-gray-300)]/70 transition-colors hover:bg-[var(--p-gray-100)]/60"
      >
        <td className="whitespace-nowrap px-3.5 py-3 align-top">
          <div className="font-mono text-xs font-bold text-[var(--p-fg)]">{p.code}</div>
          {!lockedUniversity && u && (
            <div className="mt-0.5 text-[11px] text-[var(--p-secondary)]">{u.shortEn}</div>
          )}
        </td>
        <td className="px-3.5 py-3 align-top">
          <div className="font-medium leading-5 text-[var(--p-fg)]">{p.nameEn}</div>
          {p.facultyEn && (
            <div className="mt-0.5 text-xs text-[var(--p-secondary)]">{p.facultyEn}</div>
          )}
        </td>
        <td className="whitespace-nowrap px-3.5 py-3 align-top">
          <span
            className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${
              p.scaleType === "bonus_8_5"
                ? "border-emerald-600/30 bg-emerald-600/10 text-emerald-900 dark:text-emerald-200"
                : "border-[var(--p-gray-300)] bg-[var(--p-gray-100)] text-[var(--p-fg)]"
            }`}
          >
            {p.scaleType === "bonus_8_5" ? c.scaleBonus : c.scaleStd}
          </span>
        </td>
        <td className="whitespace-nowrap px-3.5 py-3 align-top">
          {p.scoreStatus === "published" ? (
            <div>
              <span className="font-mono text-sm font-bold text-[var(--p-fg)]">
                {formatScoreNum(primaryVal)}
              </span>
              <span className="ml-1.5 text-[11px] text-[var(--p-secondary)]">
                {primaryLabel}
              </span>
            </div>
          ) : (
            <span className="text-xs text-[var(--p-secondary)]">{statusLabel(p, c)}</span>
          )}
        </td>
        <td className="px-3.5 py-3 align-top font-mono text-xs text-[var(--p-secondary)]">
          {extraText || "—"}
        </td>
        <td className="whitespace-nowrap px-3.5 py-3 text-right align-top">
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleCompare}
              className={`rounded-lg border px-2 py-1 text-xs font-medium ${
                isCompared
                  ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]"
                  : "border-[var(--p-gray-300)] bg-[var(--p-bg)] text-[var(--p-fg)] hover:bg-[var(--p-gray-200)]"
              }`}
            >
              {isCompared ? c.btnCompareAdded : c.btnCompareAdd}
            </button>
            <button
              type="button"
              onClick={onToggleExpand}
              className="rounded-lg border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-2 py-1 text-xs font-medium text-[var(--p-fg)] hover:bg-[var(--p-gray-200)]"
            >
              {isExpanded ? c.btnHide : c.btnDetails}
            </button>
          </div>
        </td>
      </tr>

      {isExpanded && (
        <tr className="border-b border-[var(--p-gray-300)] bg-[var(--p-gray-100)]/70">
          <td colSpan={6} className="px-4 py-4">
            <dl className="m-0 grid gap-x-6 gap-y-2.5 text-xs leading-6 sm:grid-cols-2">
              {p.formulaEn && (
                <div>
                  <dt className="font-semibold text-[var(--p-fg)]">{c.lblFormula}</dt>
                  <dd className="m-0 text-[var(--p-secondary)]">{p.formulaEn}</dd>
                </div>
              )}
              {p.weighting2026En && (
                <div>
                  <dt className="font-semibold text-[var(--p-fg)]">{c.lblWeight26}</dt>
                  <dd className="m-0 text-[var(--p-secondary)]">{p.weighting2026En}</dd>
                </div>
              )}
              {p.weighting2027En && (
                <div>
                  <dt className="font-semibold text-[var(--p-fg)]">{c.lblWeight27}</dt>
                  <dd className="m-0 text-[var(--p-secondary)]">{p.weighting2027En}</dd>
                </div>
              )}
              {p.minReq2027En && (
                <div>
                  <dt className="font-semibold text-[var(--p-fg)]">{c.lblMinReq27}</dt>
                  <dd className="m-0 text-[var(--p-secondary)]">{p.minReq2027En}</dd>
                </div>
              )}
              {p.preferredSubjectNoteEn && (
                <div>
                  <dt className="font-semibold text-[var(--p-fg)]">{c.lblPrefSubj}</dt>
                  <dd className="m-0 text-[var(--p-secondary)]">{p.preferredSubjectNoteEn}</dd>
                </div>
              )}
              {p.medianSampleGrades && (
                <div>
                  <dt className="font-semibold text-[var(--p-fg)]">{c.lblMedGrades}</dt>
                  <dd className="m-0 font-mono text-[var(--p-secondary)]">{p.medianSampleGrades}</dd>
                </div>
              )}
              {p.lqSampleGrades && (
                <div>
                  <dt className="font-semibold text-[var(--p-fg)]">{c.lblLqGrades}</dt>
                  <dd className="m-0 font-mono text-[var(--p-secondary)]">{p.lqSampleGrades}</dd>
                </div>
              )}
              {p.remarksEn && (
                <div className="sm:col-span-2">
                  <dt className="font-semibold text-[var(--p-fg)]">{c.lblRemarks}</dt>
                  <dd className="m-0 text-[var(--p-secondary)]">{p.remarksEn}</dd>
                </div>
              )}
              {p.scoreStatusTextEn && p.scoreStatus !== "published" && (
                <div className="sm:col-span-2">
                  <dt className="font-semibold text-[var(--p-fg)]">{c.lblRemarks}</dt>
                  <dd className="m-0 text-[var(--p-secondary)]">{p.scoreStatusTextEn}</dd>
                </div>
              )}
            </dl>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium">
              <a
                href={p.sourcePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                {c.lblOfficialPdf}
              </a>
              {!lockedUniversity && (
                <Link
                  href={uniPageHref(p.universityId, locale)}
                  className="underline underline-offset-4"
                >
                  {u?.shortEn} {c.lblUniPage}
                </Link>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  DSE_GRADES,
  JUPAS_2027_KEY_DATES,
  buildJupas2027Ics,
  evaluateDseProfile,
  type CsdGrade,
  type DseGrade,
  type DseInput,
  type ElectiveGrade,
  type UiLocale,
} from "@/lib/dse-jupas";
import { trackToolEvent } from "@/lib/analytics";

type CopyPack = {
  presetHeading: string;
  presetBaseline: string;
  presetMid: string;
  presetTop: string;
  resetBtn: string;
  inputHeading: string;
  inputNote: string;
  chi: string;
  eng: string;
  math: string;
  csd: string;
  csdAttained: string;
  csdUnattained: string;
  elective1: string;
  elective2: string;
  elective3: string;
  m1m2: string;
  notTaken: string;
  weightToggle: string;
  weightNote: string;
  weightEng: string;
  weightMath: string;
  weightBestE: string;
  weightedSummary: string;
  scoreStd5: string;
  scoreStd6: string;
  scoreBonus5: string;
  scoreBonus6: string;
  starBonusLabel: string;
  calculablePrefix: string;
  calculableSuffix: string;
  tableHeading: string;
  tableSub: string;
  colUni: string;
  colGer: string;
  colStatus: string;
  colScore: string;
  colNotes: string;
  statusMet: string;
  statusFlex: string;
  statusNotMet: string;
  scaleBonus: string;
  scaleStd: string;
  flexDisclaimer: string;
  timelineHeading: string;
  timelineSub: string;
  downloadIcs: string;
  subjectShort: Record<"chi" | "eng" | "math" | "csd" | "e1" | "e2", string>;
  missingPrefix: string;
  csdFailText: string;
  naText: string;
  officialSource: string;
  exceptionLabel: string;
};

const COPY: Record<UiLocale, CopyPack> = {
  tc: {
    presetHeading: "快速載入常見成績情景：",
    presetBaseline: "剛好達標 332A33",
    presetMid: "中上摘雙星（5* 5 5 4 4）",
    presetTop: "拔尖衝三大（5** 5* 5* 5 5 4）",
    resetBtn: "重設",
    inputHeading: "1. 輸入預期或實得 HKDSE 成績",
    inputNote: "公民與社會發展科「達標（A）」僅作入學門檻檢核，不計入任何大學總分（只計算甲類科目與 M1／M2 最佳 5／6 科）。",
    chi: "中國語文",
    eng: "英國語文",
    math: "數學（必修）",
    csd: "公民與社會發展",
    csdAttained: "達標（Attained）",
    csdUnattained: "未達標（U）",
    elective1: "選修科 1",
    elective2: "選修科 2",
    elective3: "選修科 3（選填）",
    m1m2: "數學延伸 M1／M2（選填）",
    notTaken: "未修讀",
    weightToggle: "展開常見課程科目比重模擬（選填）",
    weightNote: "各大學特定課程會對英文、數學或指定選修科乘以不同比重（如 1.25×、1.5×、2.0×）。以下僅作模擬示範，實際公式請核對官方課程列表。",
    weightEng: "英文比重",
    weightMath: "數學比重",
    weightBestE: "最佳選修比重",
    weightedSummary: "加權後最佳 5 科估算：",
    scoreStd5: "傳統 7 分制 · Best 5",
    scoreStd6: "傳統 7 分制 · Best 6",
    scoreBonus5: "8.5 星級加分制 · Best 5",
    scoreBonus6: "8.5 星級加分制 · Best 6",
    starBonusLabel: "摘星紅利",
    calculablePrefix: "目前已納入計算：",
    calculableSuffix: "科甲類／M1·M2 科目",
    tableHeading: "2. 2027 屆八大資助大學門檻診斷與換分對照",
    tableSub: "嚴格按各校 2027 官方 JUPAS 最低入學要求及換算表即時計算（科大學分表列至 2 級，1 級按 0 分計；中大醫學兩課程例外）。",
    colUni: "大學（JUPAS 編號字首）",
    colGer: "最低門檻",
    colStatus: "達標診斷",
    colScore: "該校換算 Best 5 / 6",
    colNotes: "官方換算規則、例外與來源",
    statusMet: "已達基本門檻",
    statusFlex: "彈性收生候選",
    statusNotMet: "暫未達門檻",
    scaleBonus: "8.5 加分制",
    scaleStd: "傳統 7 分制",
    flexDisclaimer: "提示：僅差 1 科 1 級者須將目標課程放於 Band A，並符合各校總分／摘星／面試要求，非保證錄取。",
    timelineHeading: "3. JUPAS 2027 官方關鍵日程時間軸",
    timelineSub: "整理自 JUPAS 官方《2027 Admissions Exercise Key Dates and Deadlines V1.1.pdf》（香港時間）。",
    downloadIcs: "匯出 2027 JUPAS 官方日程 (.ics)",
    subjectShort: { chi: "中文", eng: "英文", math: "數學", csd: "公民", e1: "選修1", e2: "選修2" },
    missingPrefix: "未達標：",
    csdFailText: "公民未達標",
    naText: "缺修讀",
    officialSource: "官方原件",
    exceptionLabel: "重要例外",
  },
  sc: {
    presetHeading: "快速载入常见成绩情景：",
    presetBaseline: "刚好达标 332A33",
    presetMid: "中上摘双星（5* 5 5 4 4）",
    presetTop: "拔尖冲三大（5** 5* 5* 5 5 4）",
    resetBtn: "重设",
    inputHeading: "1. 输入预期或实得 HKDSE 成绩",
    inputNote: "公民与社会发展科“达标（A）”仅作入学门槛检核，不计入任何大学总分（只计算甲类科目与 M1／M2 最佳 5／6 科）。",
    chi: "中国语文",
    eng: "英国语文",
    math: "数学（必修）",
    csd: "公民与社会发展",
    csdAttained: "达标（Attained）",
    csdUnattained: "未达标（U）",
    elective1: "选修科 1",
    elective2: "选修科 2",
    elective3: "选修科 3（选填）",
    m1m2: "数学延伸 M1／M2（选填）",
    notTaken: "未修读",
    weightToggle: "展开常见课程科目比重模拟（选填）",
    weightNote: "各大学特定课程会对英文、数学或指定选修科乘以不同比重（如 1.25×、1.5×、2.0×）。以下仅作模拟示范，实际公式请核对官方课程列表。",
    weightEng: "英文比重",
    weightMath: "数学比重",
    weightBestE: "最佳选修比重",
    weightedSummary: "加权后最佳 5 科估算：",
    scoreStd5: "传统 7 分制 · Best 5",
    scoreStd6: "传统 7 分制 · Best 6",
    scoreBonus5: "8.5 星级加分制 · Best 5",
    scoreBonus6: "8.5 星级加分制 · Best 6",
    starBonusLabel: "摘星红利",
    calculablePrefix: "目前已纳入计算：",
    calculableSuffix: "科甲类／M1·M2 科目",
    tableHeading: "2. 2027 届八大资助大学门槛诊断与换分对照",
    tableSub: "严格按各校 2027 官方 JUPAS 最低入学要求及换算表实时计算（科大分表列至 2 级，1 级按 0 分计；中大医学两课程例外）。",
    colUni: "大学（JUPAS 编号字首）",
    colGer: "最低门槛",
    colStatus: "达标诊断",
    colScore: "该校换算 Best 5 / 6",
    colNotes: "官方换算规则、例外与来源",
    statusMet: "已达基本门槛",
    statusFlex: "弹性收生候选",
    statusNotMet: "暂未达门槛",
    scaleBonus: "8.5 加分制",
    scaleStd: "传统 7 分制",
    flexDisclaimer: "提示：仅差 1 科 1 级者须将目标课程放于 Band A，并符合各校总分／摘星／面试要求，非保证录取。",
    timelineHeading: "3. JUPAS 2027 官方关键日程时间轴",
    timelineSub: "整理自 JUPAS 官方《2027 Admissions Exercise Key Dates and Deadlines V1.1.pdf》（香港时间）。",
    downloadIcs: "导出 2027 JUPAS 官方日程 (.ics)",
    subjectShort: { chi: "中文", eng: "英文", math: "数学", csd: "公民", e1: "选修1", e2: "选修2" },
    missingPrefix: "未达标：",
    csdFailText: "公民未达标",
    naText: "缺修读",
    officialSource: "官方原件",
    exceptionLabel: "重要例外",
  },
  en: {
    presetHeading: "Load a sample score profile:",
    presetBaseline: "Baseline 332A33",
    presetMid: "Strong 5* 5 5 4 4",
    presetTop: "Top 5** 5* 5* 5 5 4",
    resetBtn: "Reset",
    inputHeading: "1. Enter Expected or Actual HKDSE Grades",
    inputNote: "Citizenship & Social Development (Attained) checks eligibility only and carries zero points in university score formulae (Category A + M1/M2 Best 5/6 calculated).",
    chi: "Chinese Language",
    eng: "English Language",
    math: "Mathematics (Compulsory)",
    csd: "Citizenship & Social Dev.",
    csdAttained: "Attained (A)",
    csdUnattained: "Unattained (U)",
    elective1: "Elective 1",
    elective2: "Elective 2",
    elective3: "Elective 3 (optional)",
    m1m2: "Math Extended M1/M2 (optional)",
    notTaken: "Not taken",
    weightToggle: "Simulate programme subject weightings (optional)",
    weightNote: "Individual programmes apply custom weightings (e.g., 1.25×, 1.5×, 2.0×) to English, Math, or preferred electives. Check the official programme table for exact formulae.",
    weightEng: "English weight",
    weightMath: "Math weight",
    weightBestE: "Best elective weight",
    weightedSummary: "Weighted Best 5 estimate:",
    scoreStd5: "Standard 7-pt · Best 5",
    scoreStd6: "Standard 7-pt · Best 6",
    scoreBonus5: "8.5-pt Bonus · Best 5",
    scoreBonus6: "8.5-pt Bonus · Best 6",
    starBonusLabel: "Star bonus",
    calculablePrefix: "Subjects counted:",
    calculableSuffix: "Category A / M1·M2",
    tableHeading: "2. 2027 Entry: All 8 UGC Universities Eligibility & Score Check",
    tableSub: "Computed strictly against each university's verified 2027 JUPAS requirements and conversion scale (HKUST scale lists down to Level 2 = 2; Level 1 treated as 0; CUHK Medicine exception noted).",
    colUni: "University (JUPAS Prefix)",
    colGer: "Min. GER",
    colStatus: "Eligibility",
    colScore: "Scaled Best 5 / 6",
    colNotes: "Official Scale Rules, Exceptions & Sources",
    statusMet: "GER Met",
    statusFlex: "Flexible Candidate",
    statusNotMet: "Below GER",
    scaleBonus: "8.5-pt scale",
    scaleStd: "7-pt scale",
    flexDisclaimer: "Note: Flexible admissions normally requires placing the target programme in Band A plus meeting score/star/interview rules. Never guarantees an offer.",
    timelineHeading: "3. JUPAS 2027 Official Key Dates",
    timelineSub: "Compiled from JUPAS 2027 Application Key Dates and Deadlines V1.1.pdf (Hong Kong Time).",
    downloadIcs: "Download 2027 JUPAS Calendar (.ics)",
    subjectShort: { chi: "Chi", eng: "Eng", math: "Math", csd: "CSD", e1: "Elec 1", e2: "Elec 2" },
    missingPrefix: "Shortfall: ",
    csdFailText: "CSD Unattained",
    naText: "missing",
    officialSource: "Official source",
    exceptionLabel: "Exception",
  },
};

const WEIGHT_OPTIONS = [1, 1.25, 1.5, 2] as const;

const DEFAULT_INPUT: DseInput = {
  chi: "4",
  eng: "5",
  math: "5*",
  csd: "A",
  electives: ["5", "4", "4", "NA"],
};

const PRESETS: Record<"baseline" | "mid" | "top", DseInput> = {
  baseline: { chi: "3", eng: "3", math: "2", csd: "A", electives: ["3", "3", "NA", "NA"] },
  mid: { chi: "4", eng: "5", math: "5*", csd: "A", electives: ["5", "4", "4", "NA"] },
  top: { chi: "5", eng: "5*", math: "5**", csd: "A", electives: ["5*", "5", "4", "NA"] },
};

function fmtScore(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, "");
}

export default function DseJupasCalculatorClient({ locale }: { locale: UiLocale }) {
  const c = COPY[locale];
  const [chi, setChi] = useState<DseGrade>(DEFAULT_INPUT.chi);
  const [eng, setEng] = useState<DseGrade>(DEFAULT_INPUT.eng);
  const [math, setMath] = useState<DseGrade>(DEFAULT_INPUT.math);
  const [csd, setCsd] = useState<CsdGrade>(DEFAULT_INPUT.csd);
  const [e1, setE1] = useState<ElectiveGrade>(DEFAULT_INPUT.electives[0]);
  const [e2, setE2] = useState<ElectiveGrade>(DEFAULT_INPUT.electives[1]);
  const [e3, setE3] = useState<ElectiveGrade>(DEFAULT_INPUT.electives[2]);
  const [e4, setE4] = useState<ElectiveGrade>(DEFAULT_INPUT.electives[3]);
  const [wEng, setWEng] = useState<number>(1);
  const [wMath, setWMath] = useState<number>(1);
  const [wElec, setWElec] = useState<number>(1);

  const result = useMemo(
    () =>
      evaluateDseProfile({
        chi,
        eng,
        math,
        csd,
        electives: [e1, e2, e3, e4],
        weights: { eng: wEng, math: wMath, bestElective: wElec },
      }),
    [chi, eng, math, csd, e1, e2, e3, e4, wEng, wMath, wElec],
  );

  function applyPreset(key: "baseline" | "mid" | "top") {
    const p = PRESETS[key];
    setChi(p.chi);
    setEng(p.eng);
    setMath(p.math);
    setCsd(p.csd);
    setE1(p.electives[0]);
    setE2(p.electives[1]);
    setE3(p.electives[2]);
    setE4(p.electives[3]);
  }

  function resetAll() {
    applyPreset("mid");
    setWEng(1);
    setWMath(1);
    setWElec(1);
  }

  function handleDownloadIcs() {
    const ics = buildJupas2027Ics(locale);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jupas-2027-official-dates.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    trackToolEvent("calendar_ics_download", { locale, scope: "jupas_2027" });
  }

  const selectCls =
    "mt-1 w-full rounded-lg border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-3 py-2 text-sm font-medium text-[var(--p-fg)] focus:border-[var(--p-fg)] focus:outline-none";

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 font-serif text-xl font-bold">{c.inputHeading}</h2>
          <button
            type="button"
            onClick={resetAll}
            className="cursor-pointer rounded-lg border border-[var(--p-gray-300)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--p-gray-100)]"
          >
            {c.resetBtn}
          </button>
        </div>
        <p className="m-0 mt-1.5 text-xs leading-6 text-[var(--p-secondary)]">
          {c.inputNote}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[var(--p-secondary)]">
            {c.presetHeading}
          </span>
          {(
            [
              ["baseline", c.presetBaseline],
              ["mid", c.presetMid],
              ["top", c.presetTop],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              className="cursor-pointer rounded-full border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] px-3 py-1 font-medium hover:border-[var(--p-fg)]"
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="text-xs font-semibold text-[var(--p-secondary)]">
            {c.chi}
            <select className={selectCls} value={chi} onChange={(e) => setChi(e.target.value as DseGrade)}>
              {DSE_GRADES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-[var(--p-secondary)]">
            {c.eng}
            <select className={selectCls} value={eng} onChange={(e) => setEng(e.target.value as DseGrade)}>
              {DSE_GRADES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-[var(--p-secondary)]">
            {c.math}
            <select className={selectCls} value={math} onChange={(e) => setMath(e.target.value as DseGrade)}>
              {DSE_GRADES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-[var(--p-secondary)]">
            {c.csd}
            <select className={selectCls} value={csd} onChange={(e) => setCsd(e.target.value as CsdGrade)}>
              <option value="A">{c.csdAttained}</option>
              <option value="U">{c.csdUnattained}</option>
            </select>
          </label>

          {(
            [
              [c.elective1, e1, setE1],
              [c.elective2, e2, setE2],
              [c.elective3, e3, setE3],
              [c.m1m2, e4, setE4],
            ] as const
          ).map(([label, val, setter]) => (
            <label key={label} className="text-xs font-semibold text-[var(--p-secondary)]">
              {label}
              <select
                className={selectCls}
                value={val}
                onChange={(e) => setter(e.target.value as ElectiveGrade)}
              >
                <option value="NA">{c.notTaken}</option>
                {DSE_GRADES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </label>
          ))}
        </div>

        <details className="mt-5 rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] px-4 py-3 text-sm">
          <summary className="cursor-pointer font-semibold text-[var(--p-fg)]">
            {c.weightToggle}
          </summary>
          <p className="m-0 mt-2 text-xs leading-6 text-[var(--p-secondary)]">
            {c.weightNote}
          </p>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {(
              [
                [c.weightEng, wEng, setWEng],
                [c.weightMath, wMath, setWMath],
                [c.weightBestE, wElec, setWElec],
              ] as const
            ).map(([label, val, setter]) => (
              <label key={label} className="text-xs font-semibold text-[var(--p-secondary)]">
                {label}
                <select
                  className={selectCls}
                  value={String(val)}
                  onChange={(e) => setter(Number(e.target.value))}
                >
                  {WEIGHT_OPTIONS.map((w) => (
                    <option key={w} value={String(w)}>{w}×</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {(wEng !== 1 || wMath !== 1 || wElec !== 1) && (
            <p className="m-0 mt-3 text-xs font-semibold text-[var(--p-fg)]">
              {c.weightedSummary} 7-pt = <span className="font-mono">{fmtScore(result.weightedStandardBest5)}</span> · 8.5-pt ={" "}
              <span className="font-mono">{fmtScore(result.weightedBonusBest5)}</span>
            </p>
          )}
        </details>
      </section>

      <section aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-4">
          <p className="m-0 text-xs text-[var(--p-secondary)]">{c.scoreStd5}</p>
          <p className="m-0 mt-1 font-mono text-2xl font-bold text-[var(--p-fg)]">
            {fmtScore(result.standardBest5)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-4">
          <p className="m-0 text-xs text-[var(--p-secondary)]">{c.scoreStd6}</p>
          <p className="m-0 mt-1 font-mono text-2xl font-bold text-[var(--p-fg)]">
            {fmtScore(result.standardBest6)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--p-fg)]/40 bg-[var(--p-bg)] p-4">
          <p className="m-0 text-xs text-[var(--p-secondary)]">{c.scoreBonus5}</p>
          <p className="m-0 mt-1 font-mono text-2xl font-bold text-[var(--p-fg)]">
            {fmtScore(result.bonusBest5)}
          </p>
          {result.starBonusDiff5 > 0 && (
            <p className="m-0 mt-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
              {c.starBonusLabel} +{fmtScore(result.starBonusDiff5)}
            </p>
          )}
        </div>
        <div className="rounded-xl border border-[var(--p-fg)]/40 bg-[var(--p-bg)] p-4">
          <p className="m-0 text-xs text-[var(--p-secondary)]">{c.scoreBonus6}</p>
          <p className="m-0 mt-1 font-mono text-2xl font-bold text-[var(--p-fg)]">
            {fmtScore(result.bonusBest6)}
          </p>
          {result.starBonusDiff6 > 0 && (
            <p className="m-0 mt-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
              {c.starBonusLabel} +{fmtScore(result.starBonusDiff6)}
            </p>
          )}
        </div>
      </section>
      <p className="m-0 -mt-5 text-right font-mono text-xs text-[var(--p-secondary)]">
        {c.calculablePrefix} {result.calculableCount} {c.calculableSuffix}
      </p>

      <section>
        <h2 className="m-0 font-serif text-2xl font-bold">{c.tableHeading}</h2>
        <p className="m-0 mt-1 text-sm text-[var(--p-secondary)]">{c.tableSub}</p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--p-gray-300)]">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--p-gray-300)] bg-[var(--p-gray-100)]">
                <th className="px-3 py-3 font-semibold">{c.colUni}</th>
                <th className="px-3 py-3 font-semibold">{c.colGer}</th>
                <th className="px-3 py-3 font-semibold">{c.colStatus}</th>
                <th className="px-3 py-3 font-semibold">{c.colScore}</th>
                <th className="px-3 py-3 font-semibold">{c.colNotes}</th>
              </tr>
            </thead>
            <tbody>
              {result.universities.map(({ university: u, status, missingItems, best5, best6 }) => {
                const uniName = locale === "en" ? u.nameEn : locale === "sc" ? u.nameSc : u.nameTc;
                const note = locale === "en" ? u.noteEn : locale === "sc" ? u.noteSc : u.noteTc;
                const exc = locale === "en" ? u.exceptionEn : locale === "sc" ? u.exceptionSc : u.exceptionTc;
                const flexRule =
                  locale === "en"
                    ? u.flexibleRuleEn
                    : locale === "sc"
                      ? u.flexibleRuleSc
                      : u.flexibleRuleTc;
                return (
                  <tr
                    key={u.id}
                    className="border-b border-[var(--p-gray-200)] align-top last:border-b-0"
                  >
                    <td className="px-3 py-3 font-semibold whitespace-nowrap">
                      {uniName}
                      <span className="mt-0.5 block font-mono text-[11px] font-normal text-[var(--p-secondary)]">
                        {u.jupasPrefix} · {u.scaleType === "bonus_8_5" ? c.scaleBonus : c.scaleStd}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-mono whitespace-nowrap">{u.gerCode}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {status === "met" && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
                          {c.statusMet}
                        </span>
                      )}
                      {status === "flexible_candidate" && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                          {c.statusFlex}
                        </span>
                      )}
                      {status === "not_met" && (
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-900">
                          {c.statusNotMet}
                        </span>
                      )}
                      {missingItems.length > 0 && (
                        <p className="m-0 mt-1.5 max-w-[170px] whitespace-normal text-[11px] leading-4 text-[var(--p-secondary)]">
                          {c.missingPrefix}
                          {missingItems
                            .map((m) =>
                              m.subject === "csd"
                                ? c.csdFailText
                                : m.got === "NA"
                                  ? `${c.subjectShort[m.subject]} (${c.naText})`
                                  : `${c.subjectShort[m.subject]} (${m.got}<${m.need})`,
                            )
                            .join(", ")}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3 font-mono font-bold whitespace-nowrap">
                      {fmtScore(best5)} <span className="font-normal text-[var(--p-secondary)]">/ {fmtScore(best6)}</span>
                    </td>
                    <td className="px-3 py-3 text-xs leading-5 text-[var(--p-secondary)]">
                      <p className="m-0 text-[var(--p-fg)]">{note}</p>
                      {exc && (
                        <p className="m-0 mt-1 font-medium text-amber-900 dark:text-amber-300">
                          {c.exceptionLabel}: {exc}
                        </p>
                      )}
                      {status === "flexible_candidate" && (
                        <p className="m-0 mt-1 text-amber-900 dark:text-amber-300">{flexRule}</p>
                      )}
                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                        {u.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-2"
                          >
                            {src.label} ↗
                          </a>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="m-0 mt-2 text-xs leading-5 text-[var(--p-secondary)]">
          {c.flexDisclaimer}
        </p>
      </section>

      <section className="rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="m-0 font-serif text-2xl font-bold">{c.timelineHeading}</h2>
            <p className="m-0 mt-1 text-xs text-[var(--p-secondary)]">{c.timelineSub}</p>
          </div>
          <button
            type="button"
            onClick={handleDownloadIcs}
            className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-[var(--p-fg)] bg-[var(--p-fg)] px-4 py-2 text-xs font-semibold text-[var(--p-bg)] hover:opacity-90"
          >
            {c.downloadIcs}
          </button>
        </div>
        <ol className="m-0 mt-5 list-none space-y-2.5 p-0">
          {JUPAS_2027_KEY_DATES.map((item) => {
            const title =
              locale === "en"
                ? item.titleEn
                : locale === "sc"
                  ? item.titleSc
                  : item.titleTc;
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-[var(--p-gray-200)] bg-[var(--p-gray-100)]/70 px-3.5 py-2.5 text-sm"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono text-xs font-bold text-[var(--p-fg)]">
                    {item.date} ({item.timeNote})
                  </span>
                  <span className="text-[var(--p-fg)]">{title}</span>
                </div>
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs underline underline-offset-2 text-[var(--p-secondary)]"
                >
                  {c.officialSource} ↗
                </a>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

"use client";

import { schoolDecisionForReport } from "@/lib/school-decision-facts";
import Localize from "@/components/Localize";
import { L, localeHref, type Locale } from "@/lib/i18n";

import { useMemo, useRef, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ShortlistButton from "@/components/ShortlistButton";
import { comparisonIndex, type ComparisonSchool as Item } from "@/lib/school-comparison";
import { comparisonHref, type ComparisonStage } from "@/lib/comparison-link";
import type { ComparisonReportFacts } from "@/lib/report-html";
import { publicSchoolGrade, reportGradeScope } from "@/lib/public-school-report";
import { updateDirectoryQuery, useDirectoryQuery } from "@/lib/use-directory-query";
import reportMeta from "@/content/report-meta.json";
import reportDigests from "@/content/report-digests.json";

const DIGESTS = reportDigests as Record<string, any>;
const TIER_CFG = reportMeta.TIER_CFG as Record<string, { c: string; b: string }>;

const PS_QUICK = ["拔萃女小學", "喇沙小學", "聖保羅男女中學附屬小學", "瑪利曼小學", "英華小學"];
const KG_QUICK = ["寶山幼兒園", "銅鑼灣維多利亞國際幼稚園", "學之園幼稚園(海翩康城)", "基督堂幼稚園", "聖公會幼稚園"];

function scoreColor(score: number): string {
  if (score >= 9) return "#0F766E";
  if (score >= 8) return "#178B9E";
  if (score >= 7) return "#D97732";
  return "#B45309";
}

export default function SchoolComparisonPage({ locale, facts }: { locale: Locale; facts: Record<string, ComparisonReportFacts> }) {
  const queryString = useDirectoryQuery();
  const params = new URLSearchParams(queryString);
  const stage: ComparisonStage = params.get("stage") === "kindergarten" ? "kindergarten" : "primary";
  const isKg = stage === "kindergarten";
  const [q, setQ] = useState("");
  const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "manual">("idle");
  const remembered = useRef<Record<ComparisonStage, string[]>>({ primary: [], kindergarten: [] });
  const { options: pool, byId } = comparisonIndex[stage];
  const selected = useMemo(() => {
    const ids = new URLSearchParams(queryString).get("schools")?.split(",") || [];
    return [...new Set(ids.map(id => byId.get(id)).filter((x): x is Item => Boolean(x)))].slice(0, 3);
  }, [queryString, byId]);

  function select(nextStage: ComparisonStage, ids: string[]) {
    remembered.current[stage] = selected.map(x => x.id);
    remembered.current[nextStage] = ids;
    const href = comparisonHref(nextStage, ids);
    updateDirectoryQuery(href.slice(href.indexOf("?")));
    setQ("");
    setShareStatus("idle");
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareStatus("copied");
    } catch {
      setShareStatus("manual");
    }
  }

  const suggestions = useMemo(() => {
    const chars = q.trim().toLowerCase().split("");
    if (!q.trim()) return [];
    const query = q.trim().toLowerCase();
    return pool
      .map((item) => {
        const source = item as { name_display?: string; name_zh?: string; simp?: string };
        const report = item.report;
        const names = [source.name_display, source.name_zh, source.simp, item.name_en, report?.n]
          .filter((name): name is string => Boolean(name));
        const searchableNames = names.flatMap((name) => [name, L(name, "tc"), L(name, "sc")])
          .map((name) => name.toLowerCase());
        const rank = searchableNames.includes(query) ? 0 : searchableNames.some(name => name.includes(query)) ? 1 : 2;
        const matches = searchableNames.some(name => chars.every(char => name.includes(char)));
        return { item, rank, matches };
      })
      .filter(hit => hit.matches && !selected.includes(hit.item))
      .sort((a, b) => a.rank - b.rank)
      .map(hit => hit.item)
      .slice(0, 8);
  }, [q, pool, selected]);

  function add(x: Item) {
    if (selected.length >= 3) return;
    select(stage, [...selected.map(item => item.id), x.id]);
  }
  function remove(x: Item) {
    select(stage, selected.filter(item => item !== x).map(item => item.id));
  }
  function addQuick(name: string) {
    const hit = pool.find((x) => (x as any).name_zh === name || (x as any).name_display === name);
    if (hit && !selected.includes(hit) && selected.length < 3) add(hit);
  }

  const quick = isKg ? KG_QUICK : PS_QUICK;

  function reviewedFacts(x: Item) {
    if (!x.report || (!x.id.startsWith("report:") && reportGradeScope(x.report.c) !== "school")) return undefined;
    return facts[x.report.c];
  }

  function decisionFor(item: Item) {
    const decision = schoolDecisionForReport(item.report?.c);
    return decision && (item.id === `report:${decision.report}` || item.id.slice(0, 6) === decision.number) ? decision : undefined;
  }

  function teachingLanguage(item: Item) {
    const decision = decisionFor(item);
    return decision && "language" in decision ? decision.language :
      reviewedFacts(item)?.language || item.teaching_language || "资料未列";
  }

  const dims: { label: string; get: (x: Item) => string }[] = [
    { label: "学费", get: x => decisionFor(x)?.fee || reviewedFacts(x)?.fee || x.fees?.replace(/^"|"$/g, "") || (x.fee_year ? `HK$${x.fee_year}/年` : "待核实") },
    { label: "教学语言", get: teachingLanguage },
    { label: isKg ? "升小衔接" : "升中衔接", get: x => decisionFor(x)?.pathway || reviewedFacts(x)?.pathway || (isKg ? x.feeder_primary : x.through_train) || "资料未列" },
    { label: "地区", get: x => x.district_zh || x.report?.d || "资料未列" },
    { label: "类型", get: x => (isKg ? x.kg_type : x.finance_type) || "资料未列" },
    { label: "平台评级", get: x => publicSchoolGrade(x.report) },
    ...(isKg ? [
      { label: "师生比", get: (x: Item) => x.teacher_ratio || "资料未列" },
      { label: "PN 班", get: (x: Item) => x.has_pn ? "有" : "待确认" },
      { label: "班制", get: (x: Item) => x.sessions?.join(" / ") || "资料未列" },
    ] : [
      { label: "小一校网", get: (x: Item) => x.school_net && /^\d+$/.test(x.school_net) ? `${x.school_net} 网` : x.school_net || "未列校网" },
      { label: "性别", get: (x: Item) => x.gender || "资料未列" },
      { label: "宗教", get: (x: Item) => x.religion_zh || "资料未列" },
      { label: "班师比", get: (x: Item) => x.class_teacher_ratio || "资料未列" },
      { label: "校车", get: (x: Item) => x.school_bus || "资料未列" },
    ]),
  ];

  function comparisonValue(label: string, item: Item, value: string) {
    const source = label === "学费" ? decisionFor(item)?.feeSource : undefined;
    return <>{value}{source && <a className="mt-1 block text-xs underline" href={source}>教育局资料</a>}</>;
  }

  const digests = selected.map((x) => {
    const code = x.report?.c;
    return code ? DIGESTS[code] || null : null;
  });

  return (
    <Localize locale={locale}>
    <main className="w-full">
      <SiteHeader locale={locale} />
      <div className="mx-auto max-w-[1180px] px-4 pb-24">
        <div className="pb-4 pt-6">
          <h1 className="font-serif text-[clamp(32px,5vw,50px)] font-bold leading-[1.08] tracking-[-1px] text-[var(--p-fg)]">
            学校对比
          </h1>
          <p className="mt-2 max-w-[640px] text-[var(--p-secondary)]">
            挑两三所同学段学校，一起看学费、教学语言和升学衔接。
          </p>
        </div>

        <div className="mb-6 flex gap-2 font-mono text-sm uppercase">
          {(["primary", "kindergarten"] as const).map((t) => (
            <button
              key={t}
              aria-pressed={stage === t}
              onClick={() => { if (t !== stage) select(t, remembered.current[t]); }}
              className={`rounded-[6px] border border-[var(--p-fg)] px-4 py-1.5 ${
                stage === t ? "bg-[var(--p-fg)] text-[var(--p-bg)]" : "text-[var(--p-fg)]"
              }`}
            >
              {t === "primary" ? "小学" : "幼稚园"}
            </button>
          ))}
        </div>


        {/* 搜索 */}
        <div className="relative">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={L(selected.length >= 3 ? "已选 3 所，可先移除一所" : "输入学校中文或英文名称", locale)}
            aria-label={L("搜索学校名称", locale)}
            disabled={selected.length >= 3}
            className="w-full rounded-[8px] border border-[rgba(48,48,48,.4)] bg-[var(--p-bg)] p-3 text-sm text-[var(--p-fg)] shadow-[0_2px_1px_rgba(0,0,0,.3)] outline-none"
          />
          {suggestions.length > 0 && (
            <ul className="absolute z-10 mt-1 w-full list-none rounded-[8px] border border-black/10 bg-[var(--p-bg)] p-0 shadow-lg dark:border-white/10">
              {suggestions.map((x, i) => (
                <li key={i}>
                  <button
                    onClick={() => add(x)}
                    className="w-full px-4 py-2 text-left text-sm text-[var(--p-fg)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                  >
                    {x.name_display || x.name_zh}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 快捷添加 */}
        {selected.length === 0 && <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase text-[var(--p-secondary)]">快捷添加：</span>
          {quick.map((name) => (
            <button
              key={name}
              onClick={() => addQuick(name)}
              disabled={selected.length >= 3}
              className="rounded-full border border-[var(--p-fg)] px-3 py-1 text-xs text-[var(--p-fg)] transition-colors hover:bg-[var(--p-fg)] hover:text-[var(--p-bg)] disabled:opacity-40"
            >
              {name}
            </button>
          ))}
        </div>}

        {/* 已选 */}
        {selected.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {selected.map((x, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--p-fg)] px-3 py-1 text-sm text-[var(--p-fg)]"
              >
                {x.name_display || x.name_zh}
                <button onClick={() => remove(x)} aria-label={L(`移除${x.name_display || x.name_zh}`, locale)} className="inline-flex size-8 items-center justify-center">✕</button>
              </span>
            ))}
          </div>
        )}

        {/* 对比表 */}
        <div className="mt-5">
          {selected.length === 0 ? (
            <p className="py-12 text-center text-[var(--p-secondary)]">选 2-3 所学校开始对比</p>
          ) : (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-bold">逐项比较</h2>
                <div className="ml-auto flex flex-wrap gap-3 text-sm font-semibold">
                  <a className="inline-flex min-h-11 items-center underline" href="#compare-scores">查看评分</a>
                  <a className="inline-flex min-h-11 items-center underline" href={localeHref("/shortlist", locale)}>我的候选</a>
                </div>
                <button onClick={share} className="min-h-11 rounded-md border border-[#176659] px-3 text-sm font-bold text-[#115849]">
                  {shareStatus === "copied" ? "已复制链接" : "复制比较链接"}
                </button>
              </div>
              {shareStatus === "manual" && <label className="mb-3 block text-sm">复制这个网址分享比较结果<input readOnly value={window.location.href} onFocus={e => e.target.select()} className="block w-full rounded border p-2" /></label>}
              <div className="divide-y divide-black/10 rounded-lg border border-black/10 md:hidden">
                {dims.map(d => <section key={d.label} className="px-3 py-3">
                  <h3 className="mb-1 font-bold text-[#185a50]">{d.label}</h3>
                  <dl className="m-0 space-y-1">
                    {selected.map(x => <div key={x.id} className="grid grid-cols-[minmax(0,4fr)_minmax(0,5fr)] gap-3 text-sm leading-relaxed">
                      <dt className="text-[var(--p-secondary)]">{x.name_display || x.name_zh}</dt><dd className="m-0 break-words">{comparisonValue(d.label, x, d.get(x))}</dd>
                    </div>)}
                  </dl>
                </section>)}
              </div>
              {/* 维度对比表 */}
              <div className="hidden md:block">
                <table className="w-full table-fixed border-collapse">
                  <thead>
                    <tr>
                      <th className="w-[125px] py-3 pr-3 text-left font-mono text-xs uppercase text-[var(--p-secondary)]">
                        维度
                      </th>
                      {selected.map((x, i) => (
                        <th key={i} className="border-l border-black/10 py-3 pl-3 text-left dark:border-white/10">
                          <span className="font-serif text-[16px] font-bold leading-snug text-[var(--p-fg)]">
                            {x.name_display || x.name_zh}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {dims.map((d, di) => (
                      <tr key={di} className="border-t border-black/10 dark:border-white/10">
                        <td className="py-3 pr-3 font-mono text-xs uppercase text-[var(--p-secondary)]">{d.label}</td>
                        {selected.map((x, si) => (
                          <td
                            key={si}
                            className="border-l border-black/10 py-3 pl-3 text-sm text-[var(--p-fg)] dark:border-white/10"
                          >
                            {comparisonValue(d.label, x, d.get(x) || "—")}
                          </td>
                        ))}
                      </tr>
                    ))}

                  </tbody>
                </table>
              </div>
              <h2 className="mb-3 mt-7 scroll-mt-6 font-serif text-xl font-bold" id="compare-scores">学校报告与评分</h2>
              {/* 评分条与摘要卡 */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {selected.map((x, i) => {
                  const dig = digests[i];
                  const t = publicSchoolGrade(x.report);
                  const cfg = TIER_CFG[t] || { c: "#56626a", b: t };
                  const code = x.report?.c;
                  return (
                    <div
                      key={i}
                      className="rounded-[12px] border border-black/10 bg-[var(--p-bg)] p-5 dark:border-white/10"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif text-[17px] font-bold leading-snug text-[var(--p-fg)]">
                          {x.name_display || x.name_zh}
                        </h3>
                        <span
                          className="inline-block shrink-0 rounded-full px-2 py-0.5 font-mono text-xs font-bold text-white"
                          style={{ background: cfg.c }}
                        >
                          {t}
                        </span>
                      </div>

                      {dig?.scores?.length ? (
                        <div className="mt-4 space-y-2">
                          {dig.scores.map((s: any, si: number) => (
                            <div key={si} className="flex items-center gap-2">
                              <span className="w-[72px] shrink-0 text-xs text-[var(--p-secondary)]">{s.label}</span>
                              <span className="h-2 flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                                <span
                                  className="block h-full rounded-full"
                                  style={{
                                    width: `${Math.min(100, s.score * 10)}%`,
                                    background: scoreColor(s.score),
                                  }}
                                />
                              </span>
                              <span className="min-w-[30px] shrink-0 text-right font-mono text-xs font-bold text-[var(--p-fg)]">
                                {s.score}/10
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        code && <p className="mt-4 text-xs text-[var(--p-secondary)]">评分依据见学校报告</p>
                      )}

                      {dig?.positioning && (
                        <p className="mt-4 text-sm leading-relaxed text-[var(--p-fg)]">
                          {dig.positioning.slice(0, 120)}
                          {dig.positioning.length > 120 ? "…" : ""}
                        </p>
                      )}

                      {dig?.suitable && (
                        <p className="mt-3 rounded-[8px] bg-black/[0.03] p-3 text-xs leading-relaxed text-[var(--p-secondary)] dark:bg-white/[0.05]">
                          <strong className="text-[var(--p-fg)]">适合人群：</strong>
                          {dig.suitable.slice(0, 160)}
                          {dig.suitable.length > 160 ? "…" : ""}
                        </p>
                      )}

                      {dig && (dig.pros?.length > 0 || dig.cons?.length > 0) && (
                        <details className="mt-3 text-sm">
                          <summary className="cursor-pointer font-bold">选校参考</summary>
                            <div className="mt-2 space-y-2">
                              {[{ label: dig.slug === "rc" ? "已核资料" : "家长好评", items: dig.pros }, { label: dig.slug === "rc" ? "待核事项" : "家长顾虑", items: dig.cons }].filter(group => group.items?.length).map(group => (
                                <div key={group.label}><strong>{group.label}</strong><ul className="list-disc pl-5">{group.items.slice(0,3).map((item: string) => <li key={item}>{item}</li>)}</ul></div>
                              ))}
                            </div>
                        </details>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {code && (
                          <a
                            href={localeHref(`/reports/${code}`, locale)}
                            className="inline-block rounded-[6px] border border-[var(--p-fg)] px-3 py-1 font-mono text-xs uppercase text-[var(--p-fg)] no-underline transition-colors hover:bg-[var(--p-fg)] hover:text-[var(--p-bg)]"
                          >
                            查看完整报告 →
                          </a>
                        )}
                        <ShortlistButton
                          name={x.name_display || x.name_zh}
                          kind={isKg ? "kindergarten" : "primary"}
                          href={code && byId.get("report:" + code)?.id === x.id ? `/reports/${code}` : undefined}
                          locale={locale}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

            </>
          )}
        </div>

        <p className="mt-8 font-mono text-xs text-[var(--p-secondary)]">
          数据来源：教育局学校概览及公开资料（学年按各项标注） · 评级为本平台参考体系 · 不构成入学建议
        </p>
      </div>
      <SiteFooter locale={locale} />
    </main>
    </Localize>
  );
}

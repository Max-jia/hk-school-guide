"use client";

import { useEffect, useMemo, useState } from "react";
import Localize from "@/components/Localize";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { localeHref, L, type Locale } from "@/lib/i18n";
import { shortlistSchool, readShortlist, SHORTLIST_CHANGE_EVENT, writeShortlist, type ShortlistEntry } from "@/lib/shortlist";

import { comparisonHref, type ComparisonStage } from "@/lib/comparison-link";
import { updateDirectoryQuery, useDirectoryQuery } from "@/lib/use-directory-query";

type Filter = "all" | "primary" | "kindergarten" | "secondary";

export default function ShortlistPage({ locale = "tc" }: { locale?: Locale }) {
  const [entries, setEntries] = useState<ShortlistEntry[]>([]);
  const params = new URLSearchParams(useDirectoryQuery());
  const value = params.get("filter");
  const filter: Filter = value === "primary" || value === "kindergarten" || value === "secondary" ? value : "all";
  const [planningRoute, setPlanningRoute] = useState("");
  const stage: ComparisonStage = params.get("stage") === "kindergarten" ? "kindergarten" : "primary";
  const [idByEntry, setIdByEntry] = useState<Map<string, string | undefined>>(new Map());
  useEffect(() => {
    if (!entries.some(entry => entry.kind !== "secondary")) return;
    let current = true;
    // An empty shortlist needs neither school directory downloaded.
    import("@/lib/school-comparison").then(({ comparisonIdForEntry }) => {
      if (current) setIdByEntry(new Map(entries.map(entry => [entry.id, comparisonIdForEntry(entry)])));
    }).catch(() => { /* The saved list and report links remain usable offline. */ });
    return () => { current = false; };
  }, [entries]);
  const savedIds = new Set(entries.filter(entry => entry.kind === stage).map(entry => idByEntry.get(entry.id)));
  const picked = [...new Set((params.get("schools") || "").split(","))].filter(id => savedIds.has(id)).slice(0, 3);
  function setFilter(next: Filter) {
    if (next === "all") params.delete("filter");
    else params.set("filter", next);
    params.delete("stage");
    params.delete("schools");
    updateDirectoryQuery(params.size ? "?" + params.toString() : "", true);
  }
  function toggleCompare(next: ComparisonStage, id: string) {
    const ids = picked.includes(id) ? picked.filter(i => i !== id) : [...picked, id];
    params.set("stage", next);
    if (ids.length) params.set("schools", ids.join(","));
    else params.delete("schools");
    updateDirectoryQuery("?" + params.toString(), true);
  }

  useEffect(() => {
    const sync = () => setEntries(readShortlist());
    sync();
    try {
      const route = JSON.parse(localStorage.getItem("hk-guide-planning-profile-v1") || "{}")?.route;
      if (["dse", "ib", "a-level"].includes(route)) setPlanningRoute(route);
    } catch { /* Saved planning preferences are optional. */ }
    window.addEventListener(SHORTLIST_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SHORTLIST_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const visible = useMemo(
    () => (filter === "all" ? entries : entries.filter((entry) => entry.kind === filter)),
    [entries, filter]
  );

  function remove(entry: ShortlistEntry) {
    writeShortlist(entries.filter((item) => item.id !== entry.id));
  }

  function clearAll() {
    if (window.confirm(L("确定清空全部候选学校吗？", locale))) writeShortlist([]);
  }

  return (
    <Localize locale={locale}>
      <main className="w-full">
        <SiteHeader locale={locale} />
        <div className="mx-auto max-w-[980px] px-4 pb-24">
          <div className="py-8">
            <p className="font-mono text-sm uppercase text-[var(--p-secondary)]">Shortlist · 我的候选</p>
            <h1 className="font-serif text-[clamp(32px,5vw,50px)] font-bold leading-[1.08] tracking-[-1px] text-[var(--p-fg)]">
              我的候选学校
            </h1>
            <p className="mt-2 max-w-[680px] text-[var(--p-secondary)]">
              把看过、想比较或准备申请的学校先收进清单，再回到报告、学校对比和派位模拟器继续判断。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-b border-[var(--p-gray-300)] pb-4">
            {([
              ["all", "全部"],
              ["primary", "小学"],
              ["kindergarten", "幼稚园"],
              ["secondary", "中学"],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`rounded-full border px-4 py-1.5 text-sm font-bold ${
                  filter === value ? "border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]" : "border-[var(--p-gray-300)] text-[var(--p-fg)]"
                }`}
              >
                {L(label, locale)}
              </button>
            ))}
            <span className="ml-auto font-mono text-xs text-[var(--p-secondary)]">{entries.length} / 60</span>
            {entries.length > 0 && (
              <button type="button" onClick={clearAll} className="text-xs text-[#C2410C] underline underline-offset-2">
                {L("清空", locale)}
              </button>
            )}
          </div>

          {visible.length === 0 ? (
            <div className="mt-8 rounded-[12px] border border-dashed border-[var(--p-gray-300)] px-6 py-12 text-center">
              <p className="font-serif text-xl font-bold text-[var(--p-fg)]">{filter === "all" ? "还没有候选学校" : "这个学段还没有候选学校"}</p>
              <p className="mt-2 text-sm text-[var(--p-secondary)]">在学校报告或学校对比页点击「加入候选」，这里会自动保存。</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <a href={localeHref("/reports", locale)} className="rounded-[8px] bg-[var(--p-fg)] px-4 py-2 text-sm font-bold text-[var(--p-bg)] no-underline">
                  {L("浏览学校报告", locale)}
                </a>
                <a href={localeHref("/compare", locale)} className="rounded-[8px] border border-[var(--p-fg)] px-4 py-2 text-sm font-bold text-[var(--p-fg)] no-underline">
                  {L("去学校对比", locale)}
                </a>
              </div>
            </div>
          ) : (
            <>
              {visible.some(entry => idByEntry.get(entry.id)) && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#edf4f1] px-4 py-3">
                  <p className="text-sm font-semibold text-[#154e42]">{picked.length ? `已选 ${picked.length} 所，最多可比较 3 所同学段学校` : "勾选两至三所同学段学校，比较学费、语言和升学衔接。"}</p>
                  {picked.length >= 2 && <a className="inline-flex min-h-11 items-center rounded-md bg-[#155a4f] px-4 text-sm font-bold text-white no-underline" href={localeHref(comparisonHref(stage, picked), locale)}>比较已选学校 →</a>}
                </div>
              )}
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((entry) => {
                const id = idByEntry.get(entry.id);
                const school = shortlistSchool(entry);
                const checked = stage === entry.kind && !!id && picked.includes(id);
                return (
                <article key={entry.id} className={`rounded-[12px] border bg-[var(--p-card)] p-4 ${checked ? "border-[#155a4f]" : "border-[var(--p-gray-300)]"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[var(--p-secondary)]">
                        {entry.kind === "primary" ? L("小学", locale) : entry.kind === "kindergarten" ? L("幼稚园", locale) : L("中学", locale)}
                      </span>
                      <h2 className="mt-1 font-serif text-lg font-bold leading-snug text-[var(--p-fg)]">{entry.name}</h2>
                    </div>
                    <button type="button" onClick={() => remove(entry)} aria-label={L("移除候选", locale)} className="text-sm text-[var(--p-secondary)] hover:text-[#C2410C]">✕</button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {entry.href && (
                      <a href={localeHref(entry.href, locale)} className="inline-flex min-h-11 items-center rounded-[6px] border border-[var(--p-fg)] px-3 py-1 text-sm text-[var(--p-fg)] no-underline">
                        {L(entry.href.startsWith("/schools/") ? "查看学校资料" : "查看报告", locale)}
                      </a>
                    )}
                    {school && <a href={localeHref(`/reports/${school.report}`, locale)} className="inline-flex min-h-11 items-center rounded-md border px-3 text-sm">{L("查看报告", locale)}</a>}
                    {entry.kind === "secondary" ? (
                      <a href={localeHref("/planning?stage=secondary" + (planningRoute ? "&route=" + planningRoute : ""), locale)} className="rounded-md border px-3 py-2 text-sm">
                        {L("中学升学规划", locale)}
                      </a>
                    ) : id ? (
                      <>
                        <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                          <input type="checkbox" checked={checked} disabled={!checked && picked.length > 0 && (picked.length >= 3 || stage !== entry.kind)} onChange={() => toggleCompare(entry.kind as ComparisonStage, id)} />
                          {L("选入比较", locale)}
                        </label>
                        <a href={localeHref(comparisonHref(entry.kind, [id]), locale)} className="inline-flex min-h-11 items-center rounded-md border px-3 text-sm">
                          {L("去对比", locale)}
                        </a>
                      </>
                    ) : <span className="text-xs text-[var(--p-secondary)]">这条记录尚未匹配到比较资料。</span>}
                  </div>
                </article>
              );})}
            </div>
            </>
          )}

          <p className="mt-8 text-xs text-[var(--p-secondary)]">ⓘ 候选清单只保存在当前浏览器，不会上传或同步到服务器；清除浏览器资料后会消失。</p>
        </div>
        <SiteFooter locale={locale} />
      </main>
    </Localize>
  );
}

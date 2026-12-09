"use client";

import { useEffect, useState } from "react";
import { L, type Locale } from "@/lib/i18n";

type FeeRow = [string, string, string, string, string, string];

// Both downloads use six quoted, single-line fields. Keep doubled quotes in school names.
function readFees(source: string): FeeRow[] {
  return source.trim().split(/\r?\n/).slice(1).map(line => {
    const cells = Array.from(line.matchAll(/(?:^|,)"((?:[^"]|"")*)"(?=,|$)/g), m => m[1].replaceAll('""', '"'));
    if (cells.length !== 6) throw new Error("Unexpected fee row");
    return cells as FeeRow;
  });
}

export default function KindergartenFeeLookup({ locale }: { locale: Locale }) {
  const t = (s: string) => L(s, locale);
  const [stage, setStage] = useState("k1");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(5);
  const [list, setList] = useState<{ url: string; rows: FeeRow[] | null }>();
  const url = `/school-fees-data/kg-2026-27-${stage}-${locale}.csv`;
  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error("Download failed");
      const rows = readFees(await response.text());
      if (!controller.signal.aborted) setList({ url, rows });
    }).catch(() => { if (!controller.signal.aborted) setList({ url, rows: null }); });
    return () => controller.abort();
  }, [url]);
  const fold = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
  const query = fold(t(search.trim()));
  const results = list?.url === url ? list.rows?.filter(r => fold(r.slice(0, 3).join(" ")).includes(query)) : undefined;
  const field = "mt-1 block w-full rounded-md border border-stone-400 bg-white p-2 text-stone-900";
  return <section id="school-fee-lookup" className="mt-6 rounded-lg border border-stone-300 p-4">
    <h2 className="!mt-0">{t("按校名或地區查學費")}</h2>
    <div className="grid gap-3 sm:grid-cols-[1fr_2fr]">
      <label>{t("學段與單位")}<select className={field} value={stage} onChange={e => { setStage(e.target.value); setLimit(5); }}>
        <option value="k1">{t("K1 · 全年學費")}</option><option value="pn">{t("N 班 · 核准月費")}</option>
      </select></label>
      <label>{t("校名、校舍或地區")}<input type="search" className={field} value={search} placeholder={t("例如：崇真、黃埔、荃灣")} onChange={e => { setSearch(e.target.value); setLimit(5); }} /></label>
    </div>
    <p className="mt-3 text-sm"><a href={url} download>{t("下載本學段完整收費表（CSV）")}</a></p>
    <p role="status">{results ? t(`找到 ${results.length} 筆，顯示 ${Math.min(limit, results.length)} 筆。`) : t(list?.url === url ? "讀取失敗，請使用上方下載連結。" : "正在讀取收費表…")}</p>
    {results?.slice(0,limit).map(([district, name, address, price, note, source]) => <details key={name+address} className="border-t border-stone-300 py-2">
      <summary className="cursor-pointer py-1 font-semibold">{name} <small className="font-normal">{district}</small></summary>
      <p className="break-words"><strong>{price}</strong></p><p>{address}</p><p>{note} <a href={source}>{t("官方原表")}</a></p>
    </details>)}
    {results && results.length>limit && <button type="button" className="mt-2 rounded border px-4 py-2" onClick={()=>setLimit(limit+20)}>{t("再看20筆")}</button>}
  </section>;
}

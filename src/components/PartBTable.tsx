"use client";
import { useEffect, useState } from "react";
import type { PartBYear, partB } from "@/lib/p1-part-b";
import { localeHref, type Locale } from "@/lib/locale";

type Row = ReturnType<typeof partB>[number] & {
  area: string;
  search: string;
  guide: string;
};
type Order = "net" | "lateRate" | "topRate" | "total";
const control =
  "rounded-lg border border-stone-300 bg-transparent px-2 py-2 text-base w-full";
const a = "underline underline-offset-4 decoration-[var(--p-purple)]";
export default function PartBTable({
  data,
  locale,
}: {
  data: Record<PartBYear, Row[]>;
  locale: Locale;
}) {
  const t = (tc: string, sc: string) => (locale === "tc" ? tc : sc);
  const [year, setYear] = useState<PartBYear>("2025");
  const [order, setOrder] = useState<Order>("net");
  const [q, setQ] = useState("");
  const query = q
    .trim()
    .replace(/(?:校?[網网])$/, "")
    .trim();
  // A jump link above the table may point to a net hidden by the active search.
  useEffect(() => {
    if (!query) return;
    const reveal = (event: MouseEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#net-"]') : null;
      const id = link?.hash.slice(1);
      if (!id || !/^net-\d{2}$/.test(id) || document.getElementById(id)) return;
      setQ("");
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    };
    document.addEventListener("click", reveal);
    return () => document.removeEventListener("click", reveal);
  }, [query]);
  const rows = data[year]
    .filter((s) => String(s.net).includes(query) || s.search.includes(query))
    .sort((x, y) =>
      order === "net" ? x.net - y.net : y[order] - x[order] || x.net - y.net,
    );
  const otherYear = year === "2025" ? "2024" : "2025";
  const previous = new Map(data[otherYear].map(row => [row.net, row]));
  const href = (s: string) => localeHref(s, locale);
  return (
    <section className="my-8 scroll-mt-20" id="results">
      <h2 className="font-serif text-2xl font-bold">
        {t("查住址校網的派位結果", "查住址校网的派位结果")}
      </h2>
      <p className="my-2 text-sm">
        {t(
          "地名只供搜尋。校網以實際住址和當屆選校名單為準。",
          "地名只供搜索。校网以实际住址和当届选校名单为准。",
        )}{" "}
        <a className={a} href={href("/estates")}>
          {t("按屋苑查校網", "按屋苑查校网")}
        </a>
      </p>
      <div className="grid grid-cols-2 gap-3 my-4 text-sm sm:grid-cols-[2fr_1fr_2fr]">
        <label className="col-span-2 sm:col-span-1">
          {t("校網或地名", "校网或地名")}
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={control}
            placeholder={t("例如 41、九龍塘", "例如 41、九龙塘")}
          />
        </label>
        <label>
          {t("優先顯示及排序年份", "优先显示及排序年份")}
          <select
            value={year}
            onChange={(e) => setYear(e.target.value as PartBYear)}
            className={control}
          >
            <option>2025</option>
            <option>2024</option>
          </select>
        </label>
        <label>
          {t("排列方式", "排列方式")}
          <select
            value={order}
            onChange={(e) => setOrder(e.target.value as Order)}
            className={control}
          >
            <option value="net">{t("校網編號", "校网编号")}</option>
            <option value="total">
              {t("乙部人數多至少", "乙部人数多至少")}
            </option>
            <option value="topRate">
              {t("首三比例高至低", "首三比例高至低")}
            </option>
            <option value="lateRate">
              {t("第11及後比例高至低", "第11及后比例高至低")}
            </option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span role="status">
          {year} {t("年在前", "年在前")} · {rows.length} / {data[year].length} {t("個校網", "个校网")}
        </span>
        <button
          type="button"
          className={a + " cursor-pointer p-2"}
          onClick={() => {
            setYear("2025");
            setQ("");
            setOrder("net");
          }}
        >
          {t("重設", "重设")}
        </button>
      </div>
      {rows.length === 0 ? (
        <p className="py-6">
          {t(
            "找不到符合的校網，試用兩位數字搜尋。",
            "找不到符合的校网，试用两位数字搜索。",
          )}
        </p>
      ) : (
        <table className="w-full table-fixed text-right text-xs tabular-nums sm:text-base">
          <caption className="text-left text-sm my-3">
            {t(
              "每格列出獲派人數 / 同年同網乙部總人數，下行為比例。切換年份會改變每網首行及排序依據。",
              "每格列出获派人数 / 同年同网乙部总人数，下行为比例。切换年份会改变每网首行及排序依据。",
            )}
          </caption>
          <thead className="sticky top-0 z-10 bg-[#183f39] text-white">
            <tr>
              <th scope="col" className="px-1 py-3 text-left sm:px-3">{t("校網 / 年", "校网 / 年")}</th>
              <th scope="col" className="px-1 sm:px-3">{t("首三志願", "首三志愿")}</th>
              <th scope="col" className="px-1 sm:px-3">第4–10</th>
              <th scope="col" className="px-1 sm:px-3">{t("第11及後", "第11及后")}</th>
            </tr>
          </thead>
          {rows.map((row) => (
            <tbody key={row.net} id={`net-${row.net}`} className="scroll-mt-24 target:bg-amber-50 target:text-stone-950">
              <tr className="bg-teal-900/5">
                <th scope="rowgroup" colSpan={4} className="p-2 text-left">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <a className={a + " text-sm sm:text-base"} href={href("/lists/primary-net-" + row.net)}>
                      {row.net}{t("網", "网")} · {row.area}　{t("學校名單", "学校名单")}
                    </a>
                    <a className={a + " text-xs font-normal sm:text-sm"} href={href("/blog/" + row.guide)}>
                      {row.net}{t("網選校攻略", "网选校攻略")} →
                    </a>
                  </div>
                </th>
              </tr>
              {([year, otherYear] as const).map((y) => {
                const s = y === year ? row : previous.get(row.net)!;
                return (
                  <tr key={y} className="border-b border-stone-200">
                    <th scope="row" className="py-2 px-1 text-left sm:px-3">
                      {s.net}{t("網", "网")} <span className="block font-normal sm:inline">{y}年</span>
                      {s.total < 10 && <small className="block">{t("少於10人", "少于10人")}</small>}
                    </th>
                    {[s.top, s.mid, s.late].map((count, i) => (
                      <td key={i} className="py-2 px-1 sm:px-3">
                        <span className="sr-only">{[t("首三志願", "首三志愿"), "第4至10", t("第11及後", "第11及后")][i]} </span>
                        <span className="whitespace-nowrap">{count}/{s.total}</span>{" "}
                        <b className="block text-sm sm:text-base">{((100 * count) / s.total).toFixed(1)}%</b>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          ))}
        </table>
      )}
    </section>
  );
}

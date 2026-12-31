"use client";
import { useState } from "react";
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
  const rows = data[year]
    .filter((s) => String(s.net).includes(query) || s.search.includes(query))
    .sort((x, y) =>
      order === "net" ? x.net - y.net : y[order] - x[order] || x.net - y.net,
    );
  const pair =
    rows.length === 1
      ? (["2024", "2025"] as const).map((y) =>
          data[y].find((r) => r.net === rows[0].net)!,
        )
      : null;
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
          {t("派位年度", "派位年度")}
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
          {year} · {rows.length} / {data[year].length} {t("個校網", "个校网")}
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
      {pair && (
        <div
          className="my-3 rounded-lg bg-stone-100 text-stone-900 p-4 text-sm"
          aria-live="polite"
        >
          <h3 className="font-semibold">
            {rows[0].net}
            {t("網 · 兩年對照", "网 · 两年对照")}
          </h3>
          <div className="mt-2 grid grid-cols-[auto_1fr_1fr] gap-2 text-center tabular-nums">
            <span>{t("年度", "年度")}</span>
            <span>首三</span>
            <span>{t("第11及後", "第11及后")}</span>
            {pair.map((s, i) => (
              <div key={s.net + "-" + i} className="contents">
                <b>{2024 + i}</b>
                <span>
                  {s.top}/{s.total}
                  <b className="block">{s.topRate.toFixed(1)}%</b>
                </span>
                <span>
                  {s.late}/{s.total}
                  <b className="block">{s.lateRate.toFixed(1)}%</b>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      {rows.length === 0 ? (
        <p className="py-6">
          {t(
            "找不到符合的校網，試用兩位數字搜尋。",
            "找不到符合的校网，试用两位数字搜索。",
          )}
        </p>
      ) : (
        <table className="w-full table-fixed text-right text-[13px] tabular-nums sm:text-base">
          <caption className="text-left text-sm my-3">
            {t(
              "上行為人數，下行為佔本網乙部的比例。點校網看學校，點地名讀攻略。",
              "上行为人数，下行为占本网乙部的比例。点校网看学校，点地名读攻略。",
            )}
          </caption>
          <thead className="bg-[#183f39] text-white">
            <tr>
              {[
                t("校網", "校网"),
                t("乙部共", "乙部共"),
                "首三",
                "4–10",
                t("11及後", "11及后"),
              ].map((label, i) => (
                <th
                  key={label}
                  scope="col"
                  className={
                    "px-1 py-3 sm:px-3 " + (i === 0 ? "text-left w-[24%]" : "")
                  }
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr id={`net-${s.net}`} key={s.net} className="scroll-mt-24 border-b border-stone-300 target:bg-amber-100 target:text-stone-950">
                <th scope="row" className="py-2 px-1 text-left sm:px-3">
                  <a
                    className={a + " text-base"}
                    href={href("/lists/primary-net-" + s.net)}
                  >
                    {s.net}
                  </a>
                  <a
                    className="block text-xs font-normal mt-1 underline underline-offset-2 sm:text-sm"
                    href={href("/blog/" + s.guide)}
                  >
                    {s.area}
                  </a>
                </th>
                <td className="px-1 sm:px-3">
                  {s.total}
                  {s.total < 10 ? (
                    <small className="block">{t("少於10人", "少于10人")}</small>
                  ) : null}
                </td>
                {[s.top, s.mid, s.late].map((n, i) => (
                  <td key={i} className="py-3 px-1 sm:px-3">
                    <b>{n}</b>
                    <span className="block text-xs sm:text-sm">
                      {((100 * n) / s.total).toFixed(1)}%
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

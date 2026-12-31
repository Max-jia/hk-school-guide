"use client";

import { useCallback, useEffect, useState } from "react";
import type fees from "@/content/primary-fee-history.json";
import type { Locale } from "@/lib/locale";

type School = (typeof fees.rows)[number] & { anchor: string };
const years = ["2022/23", "2023/24", "2024/25", "2025/26", "2026/27"];
const control =
  "min-w-0 w-full rounded-lg border border-stone-300 px-2 py-2 text-base bg-[var(--p-card)]";
const link = "underline underline-offset-4 decoration-[var(--p-purple)]";
const grid =
  "grid grid-cols-[1fr_1fr_1.15fr] md:grid-cols-[2.6fr_1fr_1fr_1.25fr] gap-x-2 gap-y-2 items-center tabular-nums text-right";
const num = (v: string | number | null) =>
  v == null ? "—" : Number(v).toLocaleString("en-US");
const signed = (v: number) => (v > 0 ? "+" : "") + num(v);
const normalize = (v: string) =>
  v
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s.()（）·,，-]/g, "")
    .replaceAll("啓", "啟");
function mode(row: School, i: number) {
  const c = row.changes[i - 1];
  return !c ? "missing" : c.reference ? "ref" : "actual";
}
export default function PrimaryFeeTable({
  rows,
  locale,
  profiles,
}: {
  rows: School[];
  locale: Locale;
  profiles: string[];
}) {
  const t = (tc: string, sc: string) => (locale === "tc" ? tc : sc);
  const sources: Record<string, string> = {
    舊證: t("舊證", "旧证"),
    直資表: t("直資表", "直资表"),
    證書: t("證書", "证书"),
    概覽: t("概覽", "概览"),
    批核備註: t("批核備註", "批核备注"),
    校網存檔: t("校方存檔", "校方存档"),
    存檔參考: t("存檔參考", "存档参考"),
    校網及概覽: t("校方存檔", "校方存档"),
    概覽及證書: t("證書", "证书"),
    校方: "校方",
    校方及概覽: t("概覽存檔", "概览存档"),
  };
  const [q, setQ] = useState(""),
    [kind, setKind] = useState(""),
    [i, setI] = useState(4),
    [scope, setScope] = useState(""),
    [order, setOrder] = useState("");
  const shown = rows.filter(
    (r) =>
      (!kind || r.kind === kind) &&
      (!scope || mode(r, i) === scope) &&
      normalize([r.name, r.unit, r.search, r.id].join(" ")).includes(
        normalize(q),
      ),
  );
  function score(r: School) {
    const c = r.changes[i - 1];
    if (order === "rate") return c?.pct ?? -Infinity;
    if (order === "added") return c?.delta ?? -Infinity;
    return r.cells[i][1] === "現行價"
      ? -Infinity
      : Number(r.cells[i][0] ?? -Infinity);
  }
  if (order) shown.sort((a, b) => score(b) - score(a));
  const actual = shown.filter((r) => mode(r, i) === "actual").length;
  const ref = shown.filter((r) => mode(r, i) === "ref").length;
  const label = {
    actual: t("已核對", "已核对"),
    ref: t("僅供參考", "仅供参考"),
    missing: t("不計算", "不计算"),
  };
  const status = (r: School) => {
    if (r.cells[i][1] === "現行價") return t("學年待核", "学年待核");
    if (r.id === "324434" && i >= 2) return t("小一零班", "小一零班");
    if (r.id === "289515") return t("未分年級", "未分年级");
    if (!r.cells[i][0] && !r.cells[i - 1][0])
      return t("兩年缺資料", "两年缺资料");
    return t("缺", "缺") + years[r.cells[i][0] ? i - 1 : i];
  };
  const reset = useCallback(() => {
    setQ("");
    setKind("");
    setI(4);
    setScope("");
    setOrder("");
  }, []);
  // A shared link can point to a section hidden by an earlier filter.
  useEffect(() => {
    let frame: number;
    const reveal = () => {
      const id = window.location.hash.slice(1);
      if (!rows.some((row) => row.anchor === id)) return;
      if (!document.getElementById(id)) reset();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const item = document.getElementById(id);
        if (item instanceof HTMLDetailsElement) {
          item.open = true;
          item.scrollIntoView({ block: "start" });
        }
      });
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", reveal);
    };
  }, [rows, reset]);
  return (
    <section id="fees" className="scroll-mt-24">
      <h2 className="font-serif text-2xl font-bold">
        {t("查自己想報的學校", "查自己想报的学校")}
      </h2>
      <p className="my-2 text-sm">
        {t(
          "金額為全年港元。點校名看五年收費及原件，選其他學年可重算當年變化。",
          "金额为全年港元。点校名看五年收费及原件，选其他学年可重算当年变化。",
        )}
      </p>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <label className="col-span-2 md:col-span-1">
          {t("學校或校部", "学校或校部")}
          <input
            type="search"
            className={control}
            value={q}
            placeholder={t("如男拔、啟新、CKY", "如男拔、启新、CKY")}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <label>
          {t("入學年度", "入学年度")}
          <select
            className={control}
            value={i}
            onChange={(e) => setI(Number(e.target.value))}
          >
            {[4, 3, 2, 1].map((j) => (
              <option key={j} value={j}>
                {years[j]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("辦學類別", "办学类别")}
          <select
            className={control}
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option value="">{t("全部", "全部")}</option>
            <option>{t("直資", "直资")}</option>
            <option>私立</option>
          </select>
        </label>
        <label>
          {t("資料依據", "资料依据")}
          <select
            className={control}
            value={scope}
            onChange={(e) => setScope(e.target.value)}
          >
            <option value="">全部</option>
            {Object.entries(label).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("排列", "排列")}
          <select
            className={control}
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          >
            <option value="">{t("按類別", "按类别")}</option>
            <option value="added">{t("加額最高", "加额最高")}</option>
            <option value="rate">{t("升幅最高", "升幅最高")}</option>
            <option value="fee">{t("學費最高", "学费最高")}</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap justify-between items-center my-3 text-sm">
        <span aria-live="polite">
          {shown.length} {t("項", "项")} · {label.actual} {actual} · {label.ref}{" "}
          {ref} · {label.missing} {shown.length - actual - ref}
        </span>
        <button className={link + " py-1"} type="button" onClick={reset}>
          {t("重設", "重置")}
        </button>
      </div>
      {order && scope === "" && (
        <p className="mb-3 text-sm">
          {t(
            "排序包含參考數字。只看已核對的升幅，請在「資料依據」選「已核對」。",
            "排序包含参考数字。只看已核对的升幅，请在「资料依据」选「已核对」。",
          )}
        </p>
      )}
      <div
        className={
          grid +
          " rounded-lg bg-stone-100 px-3 py-2 text-sm font-semibold text-stone-800"
        }
      >
        <span className="hidden text-left md:block">
          {t("學校及校部", "学校及校部")}
        </span>
        <span>{years[i - 1]}</span>
        <span>{years[i]}</span>
        <span>{t("差額 / 升跌", "差额 / 升跌")}</span>
      </div>
      {!shown.length && (
        <p className="py-6">
          {t(
            "找不到相符記錄。可試用校名其中兩三個字，或重設篩選。",
            "找不到相符记录。可试用校名其中两三个字，或重置筛选。",
          )}
        </p>
      )}
      {shown.map((r) => {
        const change = r.changes[i - 1],
          type = mode(r, i);
        return (
          <details
            className="group scroll-mt-24 border-b border-stone-300 target:bg-purple-50/60"
            id={r.anchor}
            key={r.anchor}
            data-school={r.id}
          >
            <summary
              className={
                grid +
                " cursor-pointer list-none px-3 py-4 hover:bg-stone-100 hover:text-stone-900"
              }
            >
              <span className="col-span-3 text-left md:col-span-1">
                <strong className="text-base">
                  <span aria-hidden="true" className="group-open:hidden">
                    ＋{" "}
                  </span>
                  <span aria-hidden="true" className="hidden group-open:inline">
                    −{" "}
                  </span>
                  {r.name} {r.unit}
                </strong>
                <span className="block text-sm opacity-80">
                  {r.kind} · {label[type]}
                </span>
              </span>
              <span>{num(r.cells[i - 1][0])}</span>
              <span className="font-semibold">
                {r.cells[i][1] === "現行價" ? "—" : num(r.cells[i][0])}
              </span>
              {change ? (
                <span className="font-medium">
                  {signed(change.delta)}
                  <small className="block text-sm">
                    {change.pct > 0 ? "+" : ""}
                    {change.pct.toFixed(2)}%
                  </small>
                </span>
              ) : (
                <span className="text-sm">{status(r)}</span>
              )}
            </summary>
            <div className="mb-4 rounded-xl bg-stone-50 p-3 text-sm text-stone-900">
              {r.note && <p className="mb-2 font-medium">{r.note}</p>}
              {r.cells[4][1] === "現行價" && (
                <p>
                  {t("教育局證書列", "教育局证书列")} {num(r.cert)}{" "}
                  {t("元，未計入指定學年。", "元，未计入指定学年。")}
                </p>
              )}
              <table className="w-full tabular-nums text-right">
                <caption className="mb-2 text-left font-medium">
                  {r.name} {r.unit} · {t("小一全年學費（港元）", "小一全年学费（港元）")}
                </caption>
                <thead>
                  <tr>
                    <th className="text-left">{t("學年", "学年")}</th>
                    <th>{t("學費", "学费")}</th>
                    <th>{t("按年變化", "按年变化")}</th>
                    <th>{t("原件", "原件")}</th>
                  </tr>
                </thead>
                <tbody>
                  {r.cells.map(([a, src, url], j) => {
                    const c = r.changes[j - 1],
                      hide = src === "現行價",
                      both = src === "概覽及證書" || src === "校網及概覽";
                    return (
                      <tr className="border-t border-stone-200" key={j}>
                        <th className="text-left py-2 font-normal">
                          {years[j]}
                        </th>
                        <td>{hide ? "—" : num(a)}</td>
                        <td>
                          {c ? (
                            <>
                              {signed(c.delta)}
                              <br />
                              {c.reference ? t("參考 ", "参考 ") : ""}
                              {c.pct > 0 ? "+" : ""}
                              {c.pct.toFixed(2)}%
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          {url && !hide ? (
                            <>
                              {both && (
                                <>
                                  <a className={link} href={profiles[j]}>
                                    {t("概覽", "概览")}
                                  </a>{" "}
                                  /{" "}
                                </>
                              )}
                              <a className={link} href={String(url)}>
                                {sources[String(src)]}
                              </a>
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {r.span && (
                <p className="mt-2 font-medium">
                  {t("2022/23至2026/27累計變化", "2022/23至2026/27累计变化")}{" "}
                  {signed(r.span.delta)} {t("元", "元")}（
                  {r.span.pct > 0 ? "+" : ""}
                  {r.span.pct.toFixed(2)}%）
                  {r.span.reference ? t(" · 僅供參考", " · 仅供参考") : ""}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                <a className={link} href={`#${r.anchor}`} aria-label={`${r.name}${r.unit} ${t("收費連結", "收费链接")}`}>
                  {t("此項收費連結", "此项收费链接")}
                </a>
                <a
                  className={link}
                  href={
                    "https://applications.edb.gov.hk/schoolsearch/schoolfee/" +
                    r.id +
                    ".pdf"
                  }
                >
                  {t("教育局收費證明書", "教育局收费证明书")} {r.id}
                </a>
                {r.extra && (
                  <a className={link} href={r.extra}>
                    {t("補充原件", "补充原件")}
                  </a>
                )}
                {r.profile && (
                  <a className={link} href={r.profile}>
                    {t("2026學校詳情", "2026学校详情")}
                  </a>
                )}
                {r.more && (
                  <a className={link} href={r.more}>
                    {t("校方資料", "校方资料")}
                  </a>
                )}
              </div>
              {r.date && (
                <p className="mt-2">
                  {t("證書所列年費", "证书所列年费")} {num(r.cert)}{" "}
                  {t("元，生效日", "元，生效日")} {r.date}{" "}
                  {t("（日．月．年）", "（日．月．年）")}
                </p>
              )}
            </div>
          </details>
        );
      })}
    </section>
  );
}

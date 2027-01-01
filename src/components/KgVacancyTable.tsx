"use client";

import { useRef, useState } from "react";
import { localeHref, type Locale } from "@/lib/locale";

export type KgDistrictRow = {
  slug: string;
  zh: string;
  zhLabel: string;
  en: string;
  closures: {
    "2020_21": number;
    "2021_22": number;
    "2022_23": number;
    "2023_24": number;
    "2024_25": number;
    fiveYearTotal: number;
  };
  enrolment2025: {
    accommodation: number;
    enrolment: number;
    unused: number;
    unusedPct: number;
  };
  vacancy2026_27: {
    total: number;
    k1Y: number;
    k1P: number;
    k1N: number;
    k1YPct: number;
    k2Y: number;
    k3Y: number;
    anyY: number;
    anyYPct: number;
  };
};

export type KgSchoolRow = {
  scrn: string;
  sessions: string;
  site: string;
  otherName: string;
  districtSlug: string;
  districtLabel: string;
  nameTc: string;
  nameLabel: string;
  nameEn: string;
  k1: string;
  k2: string;
  k3: string;
  asAt: string;
  profileSlug: string | null;
};

type DistrictOrder = "k1YPct" | "unusedPct" | "closures" | "totalVac";
type GradeFilter = "all" | "k1Day" | "k1Y" | "k2Y" | "k3Y" | "k1P" | "k1N" | "full";

const control =
  "w-full rounded-lg border border-stone-300 bg-transparent px-2.5 py-2 text-base";
const link = "underline underline-offset-4 decoration-[var(--p-purple)]";
const n = (v: number) => v.toLocaleString("en-US");

function StatusBadge({
  code,
  locale,
}: {
  code: string;
  locale: Locale;
}) {
  const t = (tc: string, sc: string) => (locale === "tc" ? tc : sc);
  if (code === "Y") {
    return (
      <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">
        {t("Y 有空缺", "Y 有空缺")}
      </span>
    );
  }
  if (code === "P") {
    return (
      <span className="inline-block rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
        {t("P 處理候補", "P 处理候补")}
      </span>
    );
  }
  if (code === "N") {
    return (
      <span className="inline-block rounded bg-stone-200 px-2 py-0.5 text-xs font-semibold text-stone-700">
        {t("N 無空缺", "N 无空缺")}
      </span>
    );
  }
  return (
    <span className="inline-block rounded bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
      {code}
    </span>
  );
}

const PAGE_SIZE = 24;

export default function KgVacancyTable({
  districts,
  initialSchools,
  totalSchools,
  schoolsDataUrl,
  locale,
}: {
  districts: KgDistrictRow[];
  initialSchools: KgSchoolRow[];
  totalSchools: number;
  schoolsDataUrl: string;
  locale: Locale;
}) {
  const t = (tc: string, sc: string) => (locale === "tc" ? tc : sc);
  const href = (path: string) => localeHref(path, locale);

  const [allSchools, setAllSchools] = useState<KgSchoolRow[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadingAll, setLoadingAll] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const fetchPromiseRef = useRef<Promise<void> | null>(null);

  const [order, setOrder] = useState<DistrictOrder>("k1YPct");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>("all");
  const [q, setQ] = useState("");

  const ensureAllSchools = () => {
    if (allSchools) return;
    if (!fetchPromiseRef.current) {
      setLoadFailed(false);
      setLoadingAll(true);
      fetchPromiseRef.current = fetch(schoolsDataUrl, { cache: "force-cache" })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<KgSchoolRow[]>;
        })
        .then((rows) => {
          setAllSchools(rows);
        })
        .catch(() => {
          setLoadFailed(true);
          fetchPromiseRef.current = null;
        })
        .finally(() => {
          setLoadingAll(false);
        });
    }
  };

  const schools = allSchools ?? initialSchools;

  const sortedDistricts = [...districts].sort((a, b) => {
    if (order === "k1YPct") {
      return (
        b.vacancy2026_27.k1YPct - a.vacancy2026_27.k1YPct ||
        b.closures.fiveYearTotal - a.closures.fiveYearTotal
      );
    }
    if (order === "unusedPct") {
      return (
        b.enrolment2025.unusedPct - a.enrolment2025.unusedPct ||
        b.enrolment2025.unused - a.enrolment2025.unused
      );
    }
    if (order === "closures") {
      return (
        b.closures.fiveYearTotal - a.closures.fiveYearTotal ||
        b.vacancy2026_27.k1YPct - a.vacancy2026_27.k1YPct
      );
    }
    return (
      b.vacancy2026_27.total - a.vacancy2026_27.total ||
      b.vacancy2026_27.k1YPct - a.vacancy2026_27.k1YPct
    );
  });

  const query = q.trim().toLowerCase();
  const filteredSchools = schools.filter((s) => {
    if (selectedDistrict !== "all" && s.districtSlug !== selectedDistrict) {
      return false;
    }
    if (gradeFilter === "k1Day" && (s.k1 !== "Y" || !s.sessions?.includes("全日"))) return false;
    if (gradeFilter === "k1Y" && s.k1 !== "Y") return false;
    if (gradeFilter === "k2Y" && s.k2 !== "Y") return false;
    if (gradeFilter === "k3Y" && s.k3 !== "Y") return false;
    if (gradeFilter === "k1N" && s.k1 !== "N") return false;
    if (gradeFilter === "k1P" && s.k1 !== "P") return false;
    if (
      gradeFilter === "full" &&
      (s.k1 === "Y" || s.k2 === "Y" || s.k3 === "Y")
    ) {
      return false;
    }
    if (!query) return true;
    return (
      s.nameTc.toLowerCase().includes(query) ||
      s.nameLabel.toLowerCase().includes(query) ||
      s.nameEn.toLowerCase().includes(query) ||
      s.districtLabel.toLowerCase().includes(query) ||
      s.otherName?.toLowerCase().includes(query) ||
      (s.scrn.replace("-", "").includes(query.replace(/[-\s]/g, "")) && /\d/.test(query))
    );
  });

  const isFiltered = query.length > 0 || selectedDistrict !== "all" || gradeFilter !== "all";
  const displayMatchedTotal = !allSchools && !isFiltered ? totalSchools : filteredSchools.length;
  const visibleSchools = filteredSchools.slice(0, visibleLimit);

  const activeDistObj =
    selectedDistrict === "all"
      ? null
      : districts.find((d) => d.slug === selectedDistrict) ?? null;

  const chooseDistrict = (slug: string) => {
    ensureAllSchools();
    setSelectedDistrict((prev) => (prev === slug ? "all" : slug));
    setVisibleLimit(PAGE_SIZE);
  };

  return (
    <>
      <section className="my-8 scroll-mt-20" id="districts">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold">
            {t("18區停辦數、學額未用率與 K1 空缺對照", "18区停办数、学额未用率与 K1 空缺对照")}
          </h2>
          <label className="text-sm flex items-center gap-2">
            <span className="shrink-0">{t("排序", "排序")}</span>
            <select
              value={order}
              onChange={(e) => setOrder(e.target.value as DistrictOrder)}
              className="rounded-lg border border-stone-300 bg-transparent px-2.5 py-1.5 text-sm"
            >
              <option value="k1YPct">{t("2026/27 K1 空缺比例高至低", "2026/27 K1 空缺比例高至低")}</option>
              <option value="unusedPct">{t("2025 學額未用率高至低", "2025 学额未用率高至低")}</option>
              <option value="closures">{t("五年停辦數目多至少", "五年停办数目多至少")}</option>
              <option value="totalVac">{t("空缺紀錄數多至少", "空缺记录数多至少")}</option>
            </select>
          </label>
        </div>
        <p className="mt-2 text-sm text-[var(--p-secondary)]">
          {t(
            "點選任意分區可聯動篩選下方 708 筆校舍紀錄，亦可打開該區免費半日班及全日班學費名單。",
            "点选任意分区可联动筛选下方 708 条校舍记录，亦可打开该区免费半日班及全日班学费名单。",
          )}
        </p>

        {/* Mobile cards */}
        <ul className="mt-4 grid gap-3 md:hidden">
          {sortedDistricts.map((d) => {
            const active = selectedDistrict === d.slug;
            return (
              <li
                key={d.slug}
                className={
                  "rounded-xl border p-3.5 text-sm " +
                  (active
                    ? "border-[var(--p-purple)] bg-purple-50/60"
                    : "border-stone-300")
                }
              >
                <div className="flex items-baseline justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => chooseDistrict(d.slug)}
                    className="cursor-pointer text-left font-serif text-lg font-bold underline decoration-[var(--p-purple)] underline-offset-4"
                  >
                    {d.zhLabel}
                  </button>
                  <span className="tabular-nums font-semibold">
                    {t("K1 空缺", "K1 空缺")} {d.vacancy2026_27.k1Y}/{d.vacancy2026_27.total}（
                    {d.vacancy2026_27.k1YPct}%）
                  </span>
                </div>
                <div className="mt-2 h-2 w-full rounded bg-stone-200">
                  <div
                    className="h-full rounded bg-[#117364]"
                    style={{ width: `${d.vacancy2026_27.k1YPct}%` }}
                  />
                </div>
                <dl className="mt-2.5 grid grid-cols-3 gap-2 tabular-nums">
                  <div>
                    <dt className="text-xs text-[var(--p-secondary)]">{t("五年停辦", "五年停办")}</dt>
                    <dd className="font-semibold">{d.closures.fiveYearTotal} {t("所", "所")}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--p-secondary)]">{t("2025 學額未用", "2025 学额未用")}</dt>
                    <dd className="font-semibold">{d.enrolment2025.unusedPct}%</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--p-secondary)]">{t("K2 / K3 空缺", "K2 / K3 空缺")}</dt>
                    <dd className="font-semibold">
                      {d.vacancy2026_27.k2Y} / {d.vacancy2026_27.k3Y}
                    </dd>
                  </div>
                </dl>
                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  <a className={link} href={href(`/lists/${d.slug}-kg-free-half-day`)}>
                    {t("免費半日班名單", "免费半日班名单")}
                  </a>
                  <a className={link} href={href(`/lists/${d.slug}-kg-full-day`)}>
                    {t("全日班學費表", "全日班学费表")}
                  </a>
                  <a
                    className={link}
                    href="#schools"
                    onClick={() => {
                      ensureAllSchools();
                      setSelectedDistrict(d.slug);
                      setVisibleLimit(PAGE_SIZE);
                    }}
                  >
                    {t("查本區學校 ↓", "查本区学校 ↓")}
                  </a>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Desktop table */}
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr className="border-b-2 border-stone-400 text-left">
                <th className="py-2 pr-3">{t("地區", "地区")}</th>
                <th className="py-2 px-2 text-right">{t("2020–24停辦", "2020–24停办")}</th>
                <th className="py-2 px-2 text-right">{t("2024/25停辦", "2024/25停办")}</th>
                <th className="py-2 px-2 text-right">{t("五年合計", "五年合计")}</th>
                <th className="py-2 px-2 text-right">{t("2025學額", "2025学额")}</th>
                <th className="py-2 px-2 text-right">{t("學額未用率", "学额未用率")}</th>
                <th className="py-2 px-2 text-right">{t("校舍紀錄", "校舍记录")}</th>
                <th className="py-2 px-2 text-right">{t("K1有空缺", "K1有空缺")}</th>
                <th className="py-2 pl-2">{t("本區名單", "本区名单")}</th>
              </tr>
            </thead>
            <tbody>
              {sortedDistricts.map((d) => {
                const active = selectedDistrict === d.slug;
                const prev4 =
                  d.closures["2020_21"] +
                  d.closures["2021_22"] +
                  d.closures["2022_23"] +
                  d.closures["2023_24"];
                return (
                  <tr
                    key={d.slug}
                    className={
                      "border-b border-stone-200 " +
                      (active ? "bg-purple-50/70" : "hover:bg-stone-50")
                    }
                  >
                    <th className="py-2.5 pr-3 text-left font-semibold">
                      <button
                        type="button"
                        onClick={() => chooseDistrict(d.slug)}
                        className="cursor-pointer underline decoration-[var(--p-purple)] underline-offset-4"
                      >
                        {d.zhLabel}
                      </button>
                    </th>
                    <td className="py-2.5 px-2 text-right">{prev4}</td>
                    <td className="py-2.5 px-2 text-right">{d.closures["2024_25"]}</td>
                    <td className="py-2.5 px-2 text-right font-semibold">
                      {d.closures.fiveYearTotal}
                    </td>
                    <td className="py-2.5 px-2 text-right">
                      {n(d.enrolment2025.accommodation)}
                    </td>
                    <td className="py-2.5 px-2 text-right">{d.enrolment2025.unusedPct}%</td>
                    <td className="py-2.5 px-2 text-right">{d.vacancy2026_27.total}</td>
                    <td className="py-2.5 px-2 text-right font-semibold">
                      {d.vacancy2026_27.k1Y}（{d.vacancy2026_27.k1YPct}%）
                    </td>
                    <td className="py-2.5 pl-2 whitespace-nowrap">
                      <a className={link + " mr-3"} href={href(`/lists/${d.slug}-kg-free-half-day`)}>
                        {t("半日免費", "半日免费")}
                      </a>
                      <a className={link} href={href(`/lists/${d.slug}-kg-full-day`)}>
                        {t("全日學費", "全日学费")}
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="my-10 scroll-mt-20" id="schools">
        <h2 className="font-serif text-2xl font-bold">
          {t("2026/27 學年 K1–K3 空缺查詢", "2026/27 学年 K1–K3 空缺查询")}
        </h2>
        <p className="mt-2 text-sm text-[var(--p-secondary)]">
          {t(
            "教育局2026年11月3日名單，708筆校舍紀錄對應701個學校編號。K1 有空缺（Y）550筆、正處理候補（P）76筆、沒有空缺（N）82筆。表內沒有剩餘學額數目。",
            "教育局2026年11月3日名单，708条校舍记录对应701个学校编号。K1 有空缺（Y）550条、正处理候补（P）76条、没有空缺（N）82条。表内没有剩余学额数目。",
          )}
        </p>
        <div className="scroll-mt-24 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-stone-900" id="waiting-status">
          <h3 className="font-bold">{t("K1 一欄寫 P，還能申請嗎？", "K1 一栏写 P，还能申请吗？")}</h3>
          <p className="mt-1">{t(
            "P 表示學校正處理候補名單上的申請。新申請是否受理，要問這個校舍。若孩子只能讀全日班，致電時先講明學年和班別，免得等到的是半日班。",
            "P 表示学校正处理候补名单上的申请。新申请是否受理，要问这个校舍。若孩子只能读全日班，致电时先讲明学年和班别，免得等到的是半日班。",
          )}</p>
          <p className="mt-2">{t(
            "可以這樣問：「想插班讀今年 K1 全日班，現在只聯絡原有候補生，還是也收新表？上午班和全日班分開排嗎？最快哪個月能入學？」",
            "可以这样问：「想插班读今年 K1 全日班，现在只联系原有候补生，还是也收新表？上午班和全日班分开排吗？最快哪个月能入学？」",
          )}</p>
          <a href={href("/blog/kg-interview-results-waitlist-registration#waiting-list")} className={link + " mt-2 inline-block"}>{t("等2027年9月入學？查新一屆候補安排", "等2027年9月入学？查新一届候补安排")}</a>
        </div>

        <p className="mt-3 text-sm leading-6">{t(
          "同名也要核對編號。例如智樂幼稚園在這份表有兩行，532550-0001 的 K1 有空缺，532550-0002 則沒有。致電時讀出完整編號，請學校確認校址。",
          "同名也要核对编号。例如智乐幼稚园在这份表有两行，532550-0001 的 K1 有空缺，532550-0002 则没有。致电时读出完整编号，请学校确认校址。",
        )}</p>
        <div className="my-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-4">
          <label className="sm:col-span-2">
            {t("校名或註冊編號", "校名或注册编号")}
            <input
              type="search"
              value={q}
              onFocus={ensureAllSchools}
              onChange={(e) => {
                ensureAllSchools();
                setQ(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={control}
              placeholder={t("例如 迦南、真光、東涌、619841", "例如 迦南、真光、东涌、619841")}
            />
          </label>
          <label>
            {t("地區", "地区")}
            <select
              value={selectedDistrict}
              onChange={(e) => {
                ensureAllSchools();
                setSelectedDistrict(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={control}
            >
              <option value="all">{t("全部 18 區（708 筆）", "全部 18 区（708 条）")}</option>
              {districts.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.zhLabel}（{d.vacancy2026_27.total}）
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("空缺狀態", "空缺状态")}
            <select
              value={gradeFilter}
              onChange={(e) => {
                ensureAllSchools();
                setGradeFilter(e.target.value as GradeFilter);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={control}
            >
              <option value="all">{t("全部紀錄", "全部记录")}</option>
              <option value="k1Y">{t("K1 有空缺（Y）", "K1 有空缺（Y）")}</option>
              <option value="k1Day">{t("K1列Y＋校址列全日", "K1列Y＋校址列全日")}</option>
              <option value="k2Y">{t("K2 有空缺（Y）", "K2 有空缺（Y）")}</option>
              <option value="k3Y">{t("K3 有空缺（Y）", "K3 有空缺（Y）")}</option>
              <option value="k1P">{t("K1 正處理候補（P）", "K1 正处理候补（P）")}</option>
              <option value="k1N">{t("K1 沒有空缺（N）", "K1 没有空缺（N）")}</option>
              <option value="full">{t("三個年級都未列 Y（含候補）", "三个年级都未列 Y（含候补）")}</option>
            </select>
          </label>
        </div>

        {gradeFilter === "k1Day" && (
          <p className="mb-3 border-l-2 border-[var(--p-purple)] pl-3 text-sm">
            {t("2026年11月，K1列Y且校址有全日班。全日班是否招收K1及有沒有空缺，請致電確認。", "2026年11月，K1列Y且校址有全日班。全日班是否招收K1及有没有空缺，请致电确认。")}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span role="status" className="font-medium">
            {loadFailed
              ? t("完整名單暫未能載入", "完整名单暂未能载入")
              : loadingAll
                ? t("正在載入 708 筆校舍紀錄…", "正在载入 708 条校舍记录…")
                : `${t("顯示", "显示")} ${displayMatchedTotal} / ${totalSchools} ${t("筆", "条")}`}
            {activeDistObj
              ? ` · ${activeDistObj.zhLabel}（K1 ${activeDistObj.vacancy2026_27.k1Y}/${activeDistObj.vacancy2026_27.total} ${t("有空缺", "有空缺")}）`
              : ""}
          </span>
          <button
            type="button"
            className={link + " cursor-pointer p-1.5"}
            onClick={() => {
              setQ("");
              setSelectedDistrict("all");
              setGradeFilter("all");
              setVisibleLimit(PAGE_SIZE);
            }}
          >
            {t("重設條件", "重设条件")}
          </button>
        </div>

        {loadFailed ? (
          <p role="alert" className="mt-3 text-sm">
            {t("目前無法核對篩選結果。", "目前无法核对筛选结果。")}{" "}
            <button className={link} type="button" onClick={ensureAllSchools}>{t("重新載入", "重新载入")}</button>
            {" · "}
            <a className={link} href={`/data/kg-closures-vacancies-schools-${locale}.csv`}>{t("下載完整名單", "下载完整名单")}</a>
          </p>
        ) : loadingAll && isFiltered ? null : filteredSchools.length === 0 ? (
          <p className="mt-4 rounded-xl border border-stone-300 p-4 text-sm">
            {t("沒有相符幼稚園，請嘗試放寬地區或空缺篩選。", "没有相符幼稚园，请尝试放宽地区或空缺筛选。")}
          </p>
        ) : (
          <>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {visibleSchools.map((s) => (
              <li
                key={s.scrn}
                className="rounded-xl border border-stone-300 bg-[var(--p-card)] p-4 text-sm"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[var(--p-secondary)]">
                  <span>
                    {s.districtLabel} · SCRN {s.scrn}
                  </span>
                  <span>
                    {t("截至", "截至")} {s.asAt}
                  </span>
                </div>
                <h3 className="mt-1.5 font-serif text-lg font-bold leading-snug">
                  {s.nameLabel}
                </h3>
                <p className="text-xs text-[var(--p-secondary)]">{s.nameEn}</p>
                {s.site && <p className="mt-2">{s.site}</p>}
                {s.otherName && <p>{t("校址表名稱", "校址表名称")} · {s.otherName}</p>}
                <p className="mt-2 text-xs">{s.sessions
                  ? t("校址班制（未分年級）", "校址班制（未分年级）") + " · " + s.sessions
                  : t("這個編號的班制待確認", "这个编号的班制待确认")}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <b>K1</b> <StatusBadge code={s.k1} locale={locale} />
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <b>K2</b> <StatusBadge code={s.k2} locale={locale} />
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <b>K3</b> <StatusBadge code={s.k3} locale={locale} />
                  </span>
                </div>
                {s.profileSlug && (
                  <p className="mt-3 text-xs">
                    <a
                      className={link}
                      href={href(`/schools/kindergarten/${s.profileSlug}`)}
                    >
                      {t("查看學校名錄及學費資料 →", "查看学校名录及学费资料 →")}
                    </a>
                  </p>
                )}
              </li>
            ))}
          </ul>
          {(!allSchools || visibleLimit < filteredSchools.length) && (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                disabled={loadingAll}
                onClick={() => {
                  ensureAllSchools();
                  setVisibleLimit((v) => v + PAGE_SIZE);
                }}
                className="rounded-xl border border-[var(--p-fg)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--p-fg)] transition hover:bg-stone-50 disabled:opacity-60"
              >
                {loadingAll
                  ? t("正在載入其餘幼稚園…", "正在载入其余幼稚园…")
                  : t(
                      `顯示更多校舍（目前顯示 ${visibleSchools.length} / ${displayMatchedTotal} 筆）`,
                      `显示更多校舍（当前显示 ${visibleSchools.length} / ${displayMatchedTotal} 条）`,
                    )}
              </button>
            </div>
          )}
          </>
        )}
      </section>
    </>
  );
}

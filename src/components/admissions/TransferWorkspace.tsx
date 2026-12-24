"use client";

import { useState, useSyncExternalStore } from "react";
import { academicYearForDay } from "@/lib/admissions/model";
import { countTransferSchools, filterTransferNotices, isTransferOpen, transferApplicationStatus, transferGrades, type TransferNotice } from "@/lib/admissions/transfers";
import { L, type Locale } from "@/lib/i18n";
import TransferCard from "./TransferCard";
import { useAdmissionsClock } from "./useAdmissionsClock";

const field = "min-w-0 max-w-full w-full rounded-xl border border-[var(--p-fg)]/20 bg-[var(--p-bg)] px-3 py-2.5 text-sm";

function subscribeFilters(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener("pageshow", listener);
  window.addEventListener("transferfilters", listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener("pageshow", listener);
    window.removeEventListener("transferfilters", listener);
  };
}

const readSearch = () => window.location.search;
const emptySearch = () => "";

export default function TransferWorkspace({ notices, locale }: { notices: TransferNotice[]; locale: Locale }) {
  const params = new URLSearchParams(useSyncExternalStore(subscribeFilters, readSearch, emptySearch));
  const { day, now } = useAdmissionsClock();
  const noticeYears = notices.map((notice) => notice.academicYear).sort();
  const thisYear = day ? academicYearForDay(day) : noticeYears[0];
  const currentYear = noticeYears.includes(thisYear) ? thisYear : noticeYears.at(-1)!;
  const years = [...new Set([currentYear, ...noticeYears])].sort();
  const districts = [...new Set(notices.map((notice) => notice.district))].sort((a, b) => a.localeCompare(b, "zh-Hant"));
  const year = years.find((option) => option === params.get("year")) ?? currentYear;
  const district = districts.find((option) => option === params.get("district")) ?? "";
  const grade = transferGrades.find((option) => option === params.get("grade")) ?? "";
  const openOnly = params.get("open") === "1";

  const [shareMessage, setShareMessage] = useState("");
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareMessage("已複製名單連結");
    } catch {
      setShareMessage("請複製瀏覽器網址，即可分享這組篩選。");
    }
  }

  function updateFilters(changes: Partial<Record<"year" | "district" | "grade" | "open", string>>) {
    setShareMessage("");
    const url = new URL(window.location.href);
    url.searchParams.set("year", year);
    for (const [key, value] of Object.entries(changes)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event("transferfilters"));
  }
  const results = filterTransferNotices(notices, year, district, grade).map((notice) => ({
    notice, status: transferApplicationStatus(notice, day, now),
  }));
  const toConfirm = results.filter(({ status }) => ["候補登記待確認", "先致電確認收表", "常設指引，收表待確認", "收表情況待覆核"].includes(status)).length;
  const matching = results.filter(({ status }) => !openOnly || isTransferOpen(status))
    .sort((a, b) => Number(isTransferOpen(b.status)) - Number(isTransferOpen(a.status))
    || Number(a.status === "已截止") - Number(b.status === "已截止")
    || (a.notice.deadline ?? "9999").localeCompare(b.notice.deadline ?? "9999"));

  return <>
    <div className="grid gap-3 rounded-2xl border border-[var(--p-fg)]/15 p-4 sm:grid-cols-3 sm:p-6">
      <label className="grid gap-1.5 text-sm font-semibold">{L("計劃何時入讀？", locale)}
        <select className={field} value={year} onChange={(event) => updateFilters({ year: event.target.value })}>
          {years.map((option) => {
            const start = Number(option.slice(0, 4));
            const period = option < thisYear ? "往年公告" : option === thisYear ? "學年內轉學" : "學年入學";
            return <option key={option} value={option}>{L(`${start} 年 9 月至 ${start + 1} 年 8 月 · ${option} ${period}`, locale)}</option>;
          })}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">{L("學校地區", locale)}
        <select className={field} value={district} onChange={(event) => updateFilters({ district: event.target.value })}>
          <option value="">{L("全港", locale)}</option>
          {districts.map((option) => <option key={option} value={option}>{L(option, locale)}</option>)}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">{L("希望入讀的年級", locale)}
        <select className={field} value={grade} onChange={(event) => updateFilters({ grade: event.target.value })}>
          <option value="">{L("全部年級", locale)}</option>
          {transferGrades.map((option, index) => <option key={option} value={option}>{L(`小${"二三四五六"[index]}`, locale)} · {option}</option>)}
        </select>
      </label>
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-sm font-semibold sm:col-span-3">
        <input
          type="checkbox"
          className="size-4 shrink-0"
          checked={openOnly}
          onChange={(event) => updateFilters({ open: event.target.checked ? "1" : "" })}
        />
        {L("只看仍可申請", locale)}
      </label>
    </div>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-x-3 text-sm">
      <p className="m-0 font-semibold" aria-live="polite">{countTransferSchools(matching.map(row => row.notice))} {L("所學校", locale)} · {matching.length} {L("輪公告", locale)}</p>
      <button type="button" className="min-h-11 font-semibold underline" onClick={copyLink}>{L("複製名單連結", locale)}</button>
      <span role="status" className="empty:hidden">{L(shareMessage, locale)}</span>
    </div>
    <p className="mb-4 mt-1 text-sm text-[var(--p-secondary)]">{L("截止時間採用香港時間。學位狀態按公告所述，申請前請與校方確認。", locale)}</p>
    {openOnly && toConfirm > 0 && <button type="button" className="mb-3 min-h-11 text-sm font-semibold underline" onClick={() => updateFilters({ open: "" })}>
      {L(`另有 ${toConfirm} 則須確認收表，查看同條件全部公告`, locale)}
    </button>}
    {matching.length === 0 && <section className="rounded-xl bg-[var(--p-fg)]/5 p-4 text-sm">
      <p>{L("目前沒有符合篩選的公告。部分學校未列年級，可清除年級再查。", locale)}</p>
      <div className="flex flex-wrap gap-4 font-semibold underline">
        {(openOnly || grade) && <button type="button" className="min-h-11" onClick={() => updateFilters({ open: "", grade: "" })}>
          {L(`查看${district || "全港"} ${year} 全部公告`, locale)}
        </button>}
        {district && <button type="button" className="min-h-11" onClick={() => updateFilters({ district: "" })}>{L("擴大到全港", locale)}</button>}
      </div>
      <p className="mb-0">{L("已來港定居、急需公營學位的家庭，可按居住地區聯絡教育局。", locale)}{" "}
        <a className="underline" href={`https://www.edb.gov.hk/${locale}/student-parents/newly-arrived-children/placement/index.html`}>{L("查詢新來港兒童學位安排", locale)} ↗</a>
      </p>
    </section>}
    <div className="grid gap-3 md:grid-cols-2">
      {matching.map(({ notice, status }) => <TransferCard key={notice.id} notice={notice} status={status} locale={locale} />)}
    </div>
  </>;
}

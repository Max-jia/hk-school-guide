"use client";

import { useMemo, useSyncExternalStore } from "react";
import { trackToolEvent } from "@/lib/analytics";
import { localeHref, type Locale } from "@/lib/locale";

export type CalendarClientEntry = {
  stage: string;
  intake: string;
  school: string;
  level: string;
  start: string;
  end: string;
  source: string;
  method: string;
  sourceAriaLabel: string;
};

export type CalendarClientVisit = {
  id: string;
  school: string;
  start: string;
  startLabel: string;
  finish: string;
  what: string;
  source: string;
  note: string;
  guide: string;
};

export type CalendarClientLabels = {
  filterNote: string;
  stageLabel: string;
  stageAll: string;
  intakeLabel: string;
  intakeAll: string;
  statusLabel: string;
  statusAll: string;
  submitBtn: string;
  resultsHeading: string;
  itemsUnit: string;
  clearFilter: string;
  downloadFiltered: string;
  downloadNote: string;
  emptyState: string;
  deadlineFormLabel: string;
  deadlineLabel: string;
  unlistedDeadline: string;
  dueTodayNote: string;
  startApplyLabel: string;
  viewOfficialNotice: string;
  interviewsHeading: string;
  openDaysHeading: string;
  checkedSelectionNote: string;
  interviewDayHint: string;
  openDayHint: string;
  schoolNoticeLink: string;
  interviewGuideLink: string;
  sessionPast: string;
  addToCalendar: string;
};

type StatusKey = "open" | "upcoming" | "undated" | "closed";

function dateLabel(value: string) {
  return value
    .replace(/^(\d{4})-(\d\d)-(\d\d)/, (_, y, m, d) => `${y}年${Number(m)}月${Number(d)}日`)
    .replace("T", " ");
}

function getHkMinuteNow(): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Hong_Kong",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(new Date())
    .replace(" ", "T");
}

function computeStatus(start: string, end: string, now: string): StatusKey {
  if (!end) return "undated";
  const day = now.slice(0, 10);
  if (end.length === 10 ? day > end : now >= end) return "closed";
  if (start && (start.length === 10 ? day < start : now < start)) return "upcoming";
  return "open";
}

const QUERY_EVENT = "admissions-calendar-query-change";

function subscribeQuery(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(QUERY_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(QUERY_EVENT, callback);
  };
}

function getSearchSnapshot(): string {
  return window.location.search;
}

const subscribeNoop = () => () => {};

function syncUrlQuery(path: string, stage: string, intake: string, status: string) {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams();
  if (stage) params.set("stage", stage);
  if (intake) params.set("intake", intake);
  if (status) params.set("status", status);
  const qs = params.toString();
  const nextUrl = `${path}${qs ? `?${qs}` : ""}${window.location.hash || ""}`;
  window.history.replaceState(null, "", nextUrl);
  window.dispatchEvent(new Event(QUERY_EVENT));
}

export default function AdmissionsCalendarClient({
  locale,
  path,
  initialNow,
  rawEntries,
  visits,
  stageLabels,
  intakeLabels,
  statusLabels,
  ui,
}: {
  locale: Locale;
  path: string;
  initialNow: string;
  rawEntries: CalendarClientEntry[];
  visits: CalendarClientVisit[];
  stageLabels: Record<string, string>;
  intakeLabels: Record<string, string>;
  statusLabels: Record<string, string>;
  ui: CalendarClientLabels;
}) {
  const searchString = useSyncExternalStore(subscribeQuery, getSearchSnapshot, () => "");
  const now = useSyncExternalStore(subscribeNoop, getHkMinuteNow, () => initialNow);

  const { stage, intake, status } = useMemo(() => {
    const params = new URLSearchParams(searchString);
    const s = params.get("stage") ?? "";
    const i = params.get("intake") ?? "";
    const st = params.get("status") ?? "";
    return {
      stage: s && Object.hasOwn(stageLabels, s) ? s : "",
      intake: i && Object.hasOwn(intakeLabels, i) ? i : "",
      status: st && Object.hasOwn(statusLabels, st) ? st : "",
    };
  }, [searchString, stageLabels, intakeLabels, statusLabels]);

  const entries = useMemo(() => {
    return rawEntries
      .map((entry) => ({
        ...entry,
        status: computeStatus(entry.start, entry.end, now),
      }))
      .filter(
        (entry) =>
          (!stage || entry.stage === stage) &&
          (!intake || entry.intake === intake) &&
          (!status || entry.status === status),
      )
      .sort((a, b) => {
        if (a.status !== b.status) return a.status.localeCompare(b.status);
        if (a.status === "closed") return b.end.localeCompare(a.end);
        if (a.status === "upcoming") return a.start.localeCompare(b.start);
        return a.end.localeCompare(b.end);
      });
  }, [rawEntries, now, stage, intake, status]);

  const updateFilters = (nextStage: string, nextIntake: string, nextStatus: string) => {
    syncUrlQuery(path, nextStage, nextIntake, nextStatus);
  };

  const download = new URLSearchParams({ lang: locale, stage, intake, status });
  const hasDownload = entries.some((entry) => entry.end && entry.status !== "closed");

  const filters = [
    {
      name: "stage",
      label: ui.stageLabel,
      all: ui.stageAll,
      options: stageLabels,
      value: stage,
      onChange: (val: string) => updateFilters(val, intake, status),
    },
    {
      name: "intake",
      label: ui.intakeLabel,
      all: ui.intakeAll,
      options: intakeLabels,
      value: intake,
      onChange: (val: string) => updateFilters(stage, val, status),
    },
    {
      name: "status",
      label: ui.statusLabel,
      all: ui.statusAll,
      options: statusLabels,
      value: status,
      onChange: (val: string) => updateFilters(stage, intake, val),
    },
  ];

  return (
    <>
      <p className="mt-4 text-sm">{ui.filterNote}</p>
      <form
        action={`${path}#calendar-results`}
        method="get"
        onSubmit={(e) => {
          e.preventDefault();
          syncUrlQuery(path, stage, intake, status);
        }}
        className="my-6 grid items-end gap-3 rounded-lg border border-stone-300 bg-stone-50 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_1fr_auto]"
      >
        {filters.map((f) => (
          <label className="grid gap-1 text-sm font-semibold" key={f.name}>
            {f.label}
            <select
              name={f.name}
              value={f.value}
              onChange={(e) => f.onChange(e.target.value)}
              className="min-h-11 w-full rounded border border-stone-400 bg-white px-2 text-base font-normal"
            >
              <option value="">{f.all}</option>
              {Object.entries(f.options).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        ))}
        <button
          type="submit"
          className="min-h-11 rounded bg-[var(--p-fg)] px-6 font-semibold text-[var(--p-bg)]"
        >
          {ui.submitBtn}
        </button>
      </form>

      <section id="calendar-results" className="scroll-mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold">
            {ui.resultsHeading}{" "}
            <span className="text-base font-normal">
              {entries.length}
              {ui.itemsUnit}
            </span>
          </h2>
          {(stage || intake || status) && (
            <button
              type="button"
              onClick={() => updateFilters("", "", "")}
              className="cursor-pointer underline"
            >
              {ui.clearFilter}
            </button>
          )}
        </div>

        {hasDownload && (
          <div className="my-4 rounded-lg border border-stone-300 px-4 py-3 text-sm">
            <a
              className="font-semibold underline underline-offset-4"
              href={`/calendars/admissions-2027.ics?${download}`}
              download
              onClick={() =>
                trackToolEvent("calendar_ics_download", {
                  locale,
                  scope: "filtered",
                  stage: stage || "all",
                  intake: intake || "all",
                  status: status || "all",
                })
              }
            >
              {ui.downloadFiltered}
            </a>
            <p className="mb-0 mt-2 text-stone-600">{ui.downloadNote}</p>
          </div>
        )}

        {entries.length === 0 && <p className="my-5">{ui.emptyState}</p>}

        {Object.entries(statusLabels).map(([key, label]) => {
          const group = entries.filter((e) => e.status === key);
          if (!group.length) return null;
          return (
            <section key={key} className="mt-5">
              <h3 className="rounded-t border-b border-stone-300 bg-stone-100 px-4 py-2 font-semibold">
                {label} · {group.length}
              </h3>
              <ul>
                {group.map((e) => (
                  <li
                    key={e.school + e.level}
                    className="grid gap-2 border-b border-stone-300 px-2 py-4 sm:grid-cols-[11rem_1fr] sm:gap-5 sm:px-4"
                  >
                    <div>
                      <p className="text-xs text-stone-600">
                        {e.end ? ui.deadlineFormLabel : ui.deadlineLabel}
                      </p>
                      <p className="mt-1 font-semibold tabular-nums">
                        {e.end ? dateLabel(e.end) : ui.unlistedDeadline}
                      </p>
                      {e.end.length === 10 && e.end === now.slice(0, 10) && (
                        <p className="text-sm">{ui.dueTodayNote}</p>
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-stone-600">
                        {stageLabels[e.stage] ?? e.stage} · {intakeLabels[e.intake] ?? e.intake}
                      </p>
                      <h4 className="mt-1 text-lg font-semibold">
                        {e.school} <span className="text-base font-normal">｜{e.level}</span>
                      </h4>
                      {e.start && (
                        <p className="mt-1 text-sm">
                          {ui.startApplyLabel} {dateLabel(e.start)}
                        </p>
                      )}
                      <p className="mt-1 leading-7">{e.method}</p>
                      <a
                        className="inline-block py-1 font-medium underline underline-offset-4"
                        href={e.source}
                        aria-label={e.sourceAriaLabel}
                      >
                        {ui.viewOfficialNotice} ↗
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </section>

      {[true, false].map((interview) => (
        <section
          key={String(interview)}
          id={interview ? "interviews" : "open-days"}
          className="my-8 scroll-mt-20"
        >
          <h2 className="font-serif text-2xl font-bold">
            {interview ? ui.interviewsHeading : ui.openDaysHeading}
          </h2>
          <p className="mt-2 text-sm">
            {ui.checkedSelectionNote}
            {interview ? ui.interviewDayHint : ui.openDayHint}
          </p>
          <ul>
            {visits
              .filter((v) => Boolean(v.guide) === interview)
              .map((v) => {
                const past = v.finish ? v.finish <= now : v.start < now.slice(0, 10);
                return (
                  <li key={v.id} className="border-b border-stone-300 py-4">
                    <p className="font-bold tabular-nums">
                      {v.startLabel}
                      {v.finish ? `–${v.finish.slice(11)}` : ""}
                    </p>
                    <h3 className="mt-1 text-lg">
                      {v.school} · {v.what}
                    </h3>
                    <p>{v.note}</p>
                    <div className="mt-2 flex flex-wrap gap-4 text-sm underline underline-offset-4">
                      <a href={v.source}>{ui.schoolNoticeLink}</a>
                      {v.guide && (
                        <a href={localeHref(`/blog/${v.guide}`, locale)}>
                          {ui.interviewGuideLink}
                        </a>
                      )}
                      {past ? (
                        ui.sessionPast
                      ) : (
                        <a
                          href={`/calendars/admissions-2027.ics?lang=${locale}&activity=${v.id}`}
                          download={`${v.id}.ics`}
                          onClick={() =>
                            trackToolEvent("calendar_ics_download", {
                              locale,
                              scope: "single",
                              activity_id: v.id,
                              activity_type: interview ? "interview" : "open_day",
                            })
                          }
                        >
                          {ui.addToCalendar}
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </>
  );
}

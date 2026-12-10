import rows from "@/content/admissions-calendar-2027.json";

export const calendarPath = "/tools/admissions-calendar-2027";
export const checkedOn = "2026-12-09";
export const stages = { pn: "PN／N1", k1: "K1／同齡幼兒班", p1: "小一新生", s1: "中一新生", pt: "小學插班", st: "中學插班" };
export const intakes = { mid: "2026/27 學年中入學", next: "2027/28 學年入學" };
export const statuses = { open: "收表期內", upcoming: "即將收表", undated: "截止日期未公布", closed: "已截止" };
export type CalendarEntry = (typeof rows)[number];
export type CalendarQuery = Record<string, string | string[] | undefined>;

// Dates and times in the source data are local to Hong Kong. Date-only deadlines
// remain on the calendar for the full day, with an explicit office-hours note.
export function hongKongMinute(now: Date) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Hong_Kong", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(now).replace(" ", "T");
}

export function deadlineStatus(entry: CalendarEntry, now: string): keyof typeof statuses {
  if (!entry.end) return "undated";
  const day = now.slice(0, 10);
  if (entry.end.length === 10 ? day > entry.end : now >= entry.end) return "closed";
  if (entry.start && (entry.start.length === 10 ? day < entry.start : now < entry.start)) return "upcoming";
  return "open";
}

export function calendarRows(query: CalendarQuery, now: string) {
  const selected = (value: CalendarQuery[string], options: Record<string, string>) =>
    typeof value === "string" && Object.hasOwn(options, value) ? value : "";
  const stage = selected(query.stage, stages);
  const intake = selected(query.intake, intakes);
  const status = selected(query.status, statuses);
  const entries = rows.map(entry => ({ ...entry, status: deadlineStatus(entry, now) }))
    .filter(entry => (!stage || entry.stage === stage) && (!intake || entry.intake === intake) && (!status || entry.status === status))
    .sort((a, b) => {
      if (a.status !== b.status) return a.status.localeCompare(b.status);
      if (a.status === "closed") return b.end.localeCompare(a.end);
      if (a.status === "upcoming") return a.start.localeCompare(b.start);
      return a.end.localeCompare(b.end);
    });
  return { stage, intake, status, entries };
}

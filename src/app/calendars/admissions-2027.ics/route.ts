import visits from "@/content/selection-events.json";
import { createHash } from "node:crypto";
import { calendarRows, hongKongMinute, type CalendarQuery } from "@/lib/admissions-calendar";
import { L } from "@/lib/i18n";

const encoder = new TextEncoder();

function foldLine(line: string) {
  const fragments: string[] = [];
  let fragment = "";
  let bytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      fragments.push(fragment);
      fragment = " ";
      bytes = 1;
    }
    fragment += character;
    bytes += size;
  }
  return [...fragments, fragment].join("\r\n");
}

function escapeText(text: string) {
  return text.replaceAll("\\", "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/[,;]/g, "\\$&");
}

function compactTime(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function GET(request: Request) {
  const search = new URL(request.url).searchParams;
  const locale = search.get("lang") === "sc" ? "sc" : "tc";
  const selection = (name: string) => {
    const values = search.getAll(name);
    return values.length === 1 ? values[0] : undefined;
  };
  const query: CalendarQuery = { stage: selection("stage"), intake: selection("intake"), status: selection("status") };
  const now = new Date();
  const { entries } = calendarRows(query, hongKongMinute(now));
  const activity = selection("activity");
  const visit = visits.find(v=>v.id===activity);
  if (search.has("activity") && !visit) return new Response(null, {status:404});
  const localTime=(value:string)=>compactTime(new Date(value+":00+08:00"));
  const events = visit ? [
    "BEGIN:VEVENT",
    "UID:school-visit-"+visit.id+"@hkschool.guide",
    "DTSTAMP:"+compactTime(now),
    ...(visit.finish ? ["DTSTART:"+localTime(visit.start),"DTEND:"+localTime(visit.finish)] :
      ["DTSTART;VALUE=DATE:"+visit.start.replaceAll("-",""),"TRANSP:TRANSPARENT"]),
    "SUMMARY:"+escapeText(L(visit.school+"｜"+visit.what,locale)),
    "DESCRIPTION:"+escapeText(L(visit.note+(visit.finish?"":" 個人報到時間以通知為準。"),locale)+"\n"+visit.source),
    "URL:"+visit.source,
    "END:VEVENT",
  ] : entries.filter(entry => entry.end && entry.status !== "closed").flatMap(entry => {
    const dateOnly = entry.end.length === 10;
    // Keep date-only deadlines all-day. A timed Hong Kong deadline has UTC+8.
    const start = dateOnly
      ? "DTSTART;VALUE=DATE:" + entry.end.replaceAll("-", "")
      : "DTSTART:" + compactTime(new Date(entry.end + ":00+08:00"));
    const id = createHash("sha256")
      .update([entry.school, entry.level, entry.stage, entry.intake].join("\n"))
      .digest("hex").slice(0, 32);
    const timing = dateOnly ? "校方只列日期，請核對收件時間。" : "截止時間按香港時間公布。";
    return [
      "BEGIN:VEVENT",
      `UID:${id}@hkschool.guide`,
      "DTSTAMP:" + compactTime(now),
      start,
      "TRANSP:TRANSPARENT",
      "SUMMARY:" + escapeText(L(`截止交表｜${entry.school} ${entry.level}`, locale)),
      "DESCRIPTION:" + escapeText(L(`${timing}\n${entry.method}`, locale) + "\n" + entry.source),
      "URL:" + entry.source,
      "END:VEVENT",
    ];
  });
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//hkschool.guide//Admissions deadlines//EN",
    "CALSCALE:GREGORIAN",
    ...events,
    "END:VCALENDAR",
    "",
  ].map(foldLine).join("\r\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="hkschool-admissions-2027.ics"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

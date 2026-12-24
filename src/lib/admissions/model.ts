export function academicYearForDay(day: string, offset = 0): string {
  const calendarYear = Number(day.slice(0, 4));
  const start = calendarYear + offset - Number(day.slice(5, 10) < "09-01");
  return `${start}/${String(start + 1).slice(-2)}`;
}

export function hongKongDay(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Hong_Kong", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}

import AdmissionsCalendarPage, { calendarMetadata } from "@/components/AdmissionsCalendarPage";
import type { CalendarQuery } from "@/lib/admissions-calendar";

export const metadata = calendarMetadata("tc");
export default function Page({ searchParams }: { searchParams: Promise<CalendarQuery> }) {
  return <AdmissionsCalendarPage locale="tc" searchParams={searchParams} />;
}

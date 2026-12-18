import AdmissionsCalendarPage, { calendarMetadata } from "@/components/AdmissionsCalendarPage";

export const revalidate = 86400;
export const metadata = calendarMetadata("sc");

export default function Page() {
  return <AdmissionsCalendarPage locale="sc" />;
}

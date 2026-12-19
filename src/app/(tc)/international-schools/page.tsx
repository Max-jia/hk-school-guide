import {
  InternationalSchoolsDirectoryPage,
  internationalSchoolsDirectoryMetadata,
} from "@/components/InternationalSchoolProfilePages";

export const metadata = internationalSchoolsDirectoryMetadata("tc");

export default function Page() {
  return <InternationalSchoolsDirectoryPage locale="tc" />;
}

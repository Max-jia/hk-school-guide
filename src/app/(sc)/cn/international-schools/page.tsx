import {
  InternationalSchoolsDirectoryPage,
  internationalSchoolsDirectoryMetadata,
} from "@/components/InternationalSchoolProfilePages";

export const metadata = internationalSchoolsDirectoryMetadata("sc");

export default function Page() {
  return <InternationalSchoolsDirectoryPage locale="sc" />;
}

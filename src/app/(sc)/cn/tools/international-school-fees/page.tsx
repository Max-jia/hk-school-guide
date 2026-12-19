import InternationalSchoolFeesPage, {
  internationalSchoolFeesMetadata,
} from "@/components/InternationalSchoolFeesPage";

export const metadata = internationalSchoolFeesMetadata("sc");

export default function Page() {
  return <InternationalSchoolFeesPage locale="sc" />;
}

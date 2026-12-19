import InternationalSchoolFeesPage, {
  internationalSchoolFeesMetadata,
} from "@/components/InternationalSchoolFeesPage";

export const metadata = internationalSchoolFeesMetadata("tc");

export default function Page() {
  return <InternationalSchoolFeesPage locale="tc" />;
}

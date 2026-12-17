import SchoolNetMapPage, {
  schoolNetMapMetadata,
} from "@/components/SchoolNetMapPage";

export const metadata = schoolNetMapMetadata("sc");

export default function Page() {
  return <SchoolNetMapPage locale="sc" />;
}

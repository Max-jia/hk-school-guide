import SchoolNetMapPage, {
  schoolNetMapMetadata,
} from "@/components/SchoolNetMapPage";

export const metadata = schoolNetMapMetadata("tc");

export default function Page() {
  return <SchoolNetMapPage locale="tc" />;
}

import EducationCostCalculatorPage, {
  educationCostMetadata,
} from "@/components/EducationCostCalculatorPage";

export const metadata = educationCostMetadata("tc");

export default function Page() {
  return <EducationCostCalculatorPage locale="tc" />;
}

import EducationCostCalculatorPage, {
  educationCostMetadata,
} from "@/components/EducationCostCalculatorPage";

export const metadata = educationCostMetadata("sc");

export default function Page() {
  return <EducationCostCalculatorPage locale="sc" />;
}

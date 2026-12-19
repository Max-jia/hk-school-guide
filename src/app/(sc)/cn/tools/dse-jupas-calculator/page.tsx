import {
  DseJupasCalculatorPage,
  dseJupasMetadata,
} from "@/components/DseJupasCalculatorPage";

export const metadata = dseJupasMetadata("sc");

export default function Page() {
  return <DseJupasCalculatorPage locale="sc" />;
}

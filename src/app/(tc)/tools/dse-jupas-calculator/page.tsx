import {
  DseJupasCalculatorPage,
  dseJupasMetadata,
} from "@/components/DseJupasCalculatorPage";

export const metadata = dseJupasMetadata("tc");

export default function Page() {
  return <DseJupasCalculatorPage locale="tc" />;
}

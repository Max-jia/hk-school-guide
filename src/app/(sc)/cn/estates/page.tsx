import { EstateNetIndex, estateMetadata } from "@/components/EstateNetPages";

export const metadata = estateMetadata("sc");

export default function Page() {
  return <EstateNetIndex locale="sc" />;
}

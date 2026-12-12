import { EstateNetIndex, estateMetadata } from "@/components/EstateNetPages";

export const metadata = estateMetadata("tc");

export default function Page() {
  return <EstateNetIndex locale="tc" />;
}

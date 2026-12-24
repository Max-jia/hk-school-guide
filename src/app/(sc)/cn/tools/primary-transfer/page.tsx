import PrimaryTransferPage, { transferMetadata } from "@/components/admissions/PrimaryTransferPage";

export const metadata = transferMetadata("sc");

export default function Page() {
  return <PrimaryTransferPage locale="sc"/>;
}

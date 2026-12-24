import PrimaryTransferPage, { transferMetadata } from "@/components/admissions/PrimaryTransferPage";

export const metadata = transferMetadata("tc");

export default function Page() {
  return <PrimaryTransferPage locale="tc"/>;
}

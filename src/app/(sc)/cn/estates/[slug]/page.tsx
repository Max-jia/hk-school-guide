import { notFound } from "next/navigation";
import { EstateNetDetail, estateMetadata } from "@/components/EstateNetPages";
import { estates, getEstate } from "@/lib/estate-school-nets";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return estates.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const estate = getEstate((await params).slug);
  if (!estate) notFound();
  return estateMetadata("sc", estate);
}

export default async function Page({ params }: Props) {
  const estate = getEstate((await params).slug);
  if (!estate) notFound();
  return <EstateNetDetail estate={estate} locale="sc" />;
}

import { SelectionPage, selectionMeta } from "@/components/SelectionPages";
import { lists } from "@/lib/school-lists";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [
    ...lists,
    { slug: "primary-pairs" },
    { slug: "p1-allocation-2025" },
    { slug: "primary-fee-changes" },
    { slug: "kg-closures-vacancies" },
    { slug: "secondary-emi-dse-2026" },
  ].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  return selectionMeta("tc", (await params).slug, false);
}

export default async function Page({ params }: Props) {
  return <SelectionPage locale="tc" slug={(await params).slug} />;
}

import { PairPage, selectionMeta } from "@/components/SelectionPages";
import { schoolPairs } from "@/lib/school-lists";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return schoolPairs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  return selectionMeta("sc", (await params).slug, true);
}

export default async function Page({ params }: Props) {
  return <PairPage locale="sc" slug={(await params).slug} />;
}

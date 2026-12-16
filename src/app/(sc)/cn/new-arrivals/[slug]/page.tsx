import ArrivalGuides, { arrivalMeta } from "@/components/ArrivalGuides";
import { guides } from "@/lib/arrival-guides";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  return arrivalMeta((await params).slug);
}
export default async function Page({ params }: Props) {
  return <ArrivalGuides slug={(await params).slug} />;
}

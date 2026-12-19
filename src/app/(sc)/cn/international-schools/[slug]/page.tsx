import type { Metadata } from "next";
import {
  InternationalSchoolDetailPage,
  internationalSchoolDetailMetadata,
} from "@/components/InternationalSchoolProfilePages";
import { INTERNATIONAL_SCHOOLS } from "@/lib/international-schools";

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return INTERNATIONAL_SCHOOLS.map((s) => ({ slug: s.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return internationalSchoolDetailMetadata(slug, "sc");
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <InternationalSchoolDetailPage slug={slug} locale="sc" />;
}

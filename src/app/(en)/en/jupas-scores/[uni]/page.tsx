import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  EnJupasUniversityPage,
  enJupasUniversityMetadata,
} from "@/components/en/EnJupasScoresPages";
import { JUPAS_UNIVERSITY_IDS, isJupasUniversityId } from "@/lib/jupas-scores";

export const dynamicParams = false;

export function generateStaticParams() {
  return JUPAS_UNIVERSITY_IDS.map((uni) => ({ uni }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ uni: string }>;
}): Promise<Metadata> {
  const { uni } = await params;
  if (!isJupasUniversityId(uni)) return {};
  return enJupasUniversityMetadata(uni);
}

export default async function Page({
  params,
}: {
  params: Promise<{ uni: string }>;
}) {
  const { uni } = await params;
  if (!isJupasUniversityId(uni)) notFound();
  return <EnJupasUniversityPage uniId={uni} />;
}

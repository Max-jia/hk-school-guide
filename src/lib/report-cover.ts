import manifest from "@/content/generated/report-covers.json";
import type { Locale } from "./locale";

type Cover = { name: string; label: string; version: string };
const covers: Record<string, Record<Locale, Cover>> = manifest;

export function reportCover(slug: string, locale: Locale) {
  const entry = covers[slug]?.[locale];
  if (!entry) return undefined;
  const path = `/covers/reports/${slug}-${locale}`;
  return {
    name: entry.name,
    label: entry.label,
    image: `${path}.svg?v=${entry.version}`,
    share: `${path}.png?v=${entry.version}`,
  };
}

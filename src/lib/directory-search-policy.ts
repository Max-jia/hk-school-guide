import exclusions from "@/content/directory-search-exclusions-2026-12.json";
import { languageAlternates, type Locale } from "./locale";

const excluded = new Set(exclusions.both);
const simplifiedOnly = new Set(exclusions.simplifiedOnly);

export function directoryIndexable(key: string, locale: Locale) {
  return !excluded.has(key) && (locale !== "sc" || !simplifiedOnly.has(key));
}

export function directoryAlternates(key: string) {
  const languages = languageAlternates(`/schools/${key}`);
  if (excluded.has(key)) return {};
  if (simplifiedOnly.has(key)) delete languages["zh-Hans"];
  return languages;
}

import { normalizeSearch } from "./normalize-search";
import type { SchoolStage } from "./school-directory-pilot";

export type HomeSchool = {
  stage: SchoolStage;
  name: string;
  simpleName: string;
  english: string;
  district: string;
  simpleDistrict: string;
  address?: string;
  net?: string;
  gender?: string;
  aliases?: string[];
  profile?: string;
  report?: string;
};

const key = (text: string) => normalizeSearch(text).replaceAll(" ", "");

export function indexHomeSchools(schools: HomeSchool[]) {
  return schools.map(school => ({
    school,
    names: [school.name, school.simpleName, school.english].filter(Boolean).map(key),
    districtNames: [school.district, school.simpleDistrict].map(key),
    aliases: (school.aliases || []).map(key),
  }));
}

export function findHomeSchools(index: ReturnType<typeof indexHomeSchools>, query: string) {
  const term = key(query);
  if (!term) return [];
  const netQuery = /^(?:校[網网]|net)?(\d{2})(?:校?[網网])?$/.exec(term);
  const matches = [];
  for (const item of index) {
    const { school, names, aliases, districtNames } = item;
    let rank = 0;
    if (netQuery && school.stage === "primary" && school.net === netQuery[1]) rank = 4;
    else if (names.includes(term)) rank = 1;
    else if (aliases.includes(term)) rank = 2;
    else if (names.some(name => name.startsWith(term))) rank = 3;
    else if (names.some(name => name.includes(term)) || aliases.some(alias => alias.includes(term))) rank = 4;
    else if (districtNames.some(name => name.includes(term))) rank = 5;
    if (rank) matches.push({ school, rank });
  }
  return matches.sort((a, b) => a.rank - b.rank || a.school.name.localeCompare(b.school.name, "zh-HK")).map(item => item.school);
}

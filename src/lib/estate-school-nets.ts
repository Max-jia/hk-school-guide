import data from "@/content/estate-school-nets.json";

export type EstateAddress = {
  phase: string;
  building: string;
  street: string;
  numbers: string;
  net: string | null;
};

export type Estate = {
  checkedOn?: string;
  slug: string;
  name: string;
  english: string;
  area: string;
  nets: string[];
  summary: string;
  note: string;
  gap: string;
  relatedSlugs?: string[];
  sources: { label: string; url: string }[];
  addresses: EstateAddress[];
};

export const estates: Estate[] = data;
export const estatePath = "/estates";
export const schoolYear = "2027/28";
export const checkedOn = "2026-12-12";
export const officialSchoolNets = "https://www.edb.gov.hk/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/school-lists/index.html";
export const officialSchoolNetMap = "https://www.map.gov.hk/gm/map/";
export const officialBoundaryData = "https://portal.csdi.gov.hk/csdi-webpage/dataset/edb_rcd_1633320960920_77011";
export const officialAddressData = "https://data.gov.hk/en-data/dataset/hk-dpo-als_01-als";

export function getEstate(slug: string): Estate | undefined {
  return estates.find(estate => estate.slug === slug);
}

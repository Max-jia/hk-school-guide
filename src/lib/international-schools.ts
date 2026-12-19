import data from "@/content/international-school-fees-2026-27.json";

export type InternationalRegion =
  | "hk_island"
  | "kowloon"
  | "new_territories"
  | "esf";

export type InternationalCurriculum =
  | "IB"
  | "A-Level"
  | "AP"
  | "British"
  | "American"
  | "Canadian"
  | "Australian"
  | "French"
  | "German"
  | "Japanese"
  | "Korean"
  | "Montessori"
  | "SEN";

export type InternationalFeeStatus =
  | "2026/27"
  | "2026_calendar"
  | "previous_cert";

export type InternationalSchoolGrade = {
  gradeTc: string;
  gradeSc: string;
  annualFee: number;
  academicYearTc: string;
  academicYearSc: string;
};

export type InternationalSchool = {
  id: string;
  nameTc: string;
  nameSc: string;
  nameEn: string;
  region: InternationalRegion;
  curricula: InternationalCurriculum[];
  curriculumTc: string;
  curriculumSc: string;
  curriculumEn: string;
  levyNoteTc: string;
  levyNoteSc: string;
  hasDebenture: boolean;
  hasCapitalLevy: boolean;
  addressTc: string;
  addressSc: string;
  feeStatus: InternationalFeeStatus;
  minFee: number;
  maxFee: number;
  grades: InternationalSchoolGrade[];
  feeCertificateUrl: string;
  schoolFeesUrl: string;
  edbProfileUrls: string[];
  reportSlugs: string[];
};

export const INTL_CHECKED_ON = data.checkedOn;
export const INTL_CSV_TC = data.csvTc;
export const INTL_CSV_SC = data.csvSc;
export const INTL_CSV_EN =
  "/school-fees-data/hong-kong-international-school-fees-2026-27-en.csv";
export const INTL_PRESS_EN =
  "/data/international-school-fees-2026-27-en-press.md";
export const INTERNATIONAL_SCHOOLS = data.schools as InternationalSchool[];

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
    : sorted[mid];
}

export function getInternationalSchoolStats() {
  const verified2026 = INTERNATIONAL_SCHOOLS.filter(
    (s) => s.feeStatus === "2026/27",
  );
  const startingFees2026 = verified2026.map((s) => s.minFee);
  const allMaxFees = INTERNATIONAL_SCHOOLS.map((s) => s.maxFee);
  const highestSchool = [...INTERNATIONAL_SCHOOLS].sort(
    (a, b) => b.maxFee - a.maxFee,
  )[0];
  const regions: InternationalRegion[] = [
    "hk_island",
    "kowloon",
    "new_territories",
    "esf",
  ];
  const byRegion = regions.map((region) => {
    const list = INTERNATIONAL_SCHOOLS.filter((s) => s.region === region);
    const verifiedList = list.filter((s) => s.feeStatus === "2026/27");
    return {
      region,
      count: list.length,
      verifiedCount: verifiedList.length,
      medianStartFee: median(
        (verifiedList.length ? verifiedList : list).map((s) => s.minFee),
      ),
      minFee: Math.min(...list.map((s) => s.minFee)),
      maxFee: Math.max(...list.map((s) => s.maxFee)),
    };
  });

  return {
    totalSchools: INTERNATIONAL_SCHOOLS.length,
    totalGrades: INTERNATIONAL_SCHOOLS.reduce((sum, s) => sum + s.grades.length, 0),
    verified2026Count: verified2026.length,
    medianStartFee2026: median(startingFees2026),
    minStartFee2026: Math.min(...startingFees2026),
    maxTuitionOverall: Math.max(...allMaxFees),
    highestSchoolNameTc: highestSchool.nameTc,
    highestSchoolNameSc: highestSchool.nameSc,
    highestSchoolNameEn: highestSchool.nameEn,
    ibCount: INTERNATIONAL_SCHOOLS.filter((s) => s.curricula.includes("IB")).length,
    aLevelCount: INTERNATIONAL_SCHOOLS.filter((s) => s.curricula.includes("A-Level")).length,
    apCount: INTERNATIONAL_SCHOOLS.filter((s) => s.curricula.includes("AP")).length,
    esfCount: INTERNATIONAL_SCHOOLS.filter((s) => s.region === "esf").length,
    withReportsCount: INTERNATIONAL_SCHOOLS.filter((s) => s.reportSlugs.length > 0).length,
    withDebentureCount: INTERNATIONAL_SCHOOLS.filter((s) => s.hasDebenture).length,
    byRegion,
  };
}

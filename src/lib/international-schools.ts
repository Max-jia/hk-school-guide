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

export const INTERNATIONAL_REGION_EN: Record<InternationalRegion, string> = {
  hk_island: "Hong Kong Island & Cross-District",
  kowloon: "Kowloon",
  new_territories: "New Territories & Islands",
  esf: "ESF (incl. Discovery & Renaissance Colleges)",
};

const GRADE_LABEL_EN: Record<string, string> = {
  "G1 Junior 至 G5": "G1 Junior to G5",
  "G10–12 亞省課程": "G10–12 Alberta Curriculum",
  "G1–2 雙語": "G1–2 Bilingual",
  "IBDP 一、二年": "IBDP Years 1–2",
  "IBDP 兩年各": "IBDP (per year, 2-year programme)",
  "K 至 G5": "K to G5",
  "P1–6 舊證": "P1–6 (previous cert)",
  "Y7–9 舊證": "Y7–9 (previous cert)",
  "Y10–11 舊證": "Y10–11 (previous cert)",
  "Y12 舊證": "Y12 (previous cert)",
  "Y13 舊證": "Y13 (previous cert)",
  "國際部 Y1–6": "International Stream Y1–6",
  "國際部 Y7–11": "International Stream Y7–11",
  "國際部 Y12–13": "International Stream Y12–13",
  "國際部 Y7–13": "International Section Y7–13",
  "小一至二": "P1–P2",
  "小三至四": "P3–P4",
  "小五至六": "P5–P6",
  "德 K01–05／英 Y1–6": "German Stream K01–05 / English Stream Y1–6",
  "德 K06–10／英 Y7–11": "German Stream K06–10 / English Stream Y7–11",
  "德 K11–12／英 Y12–13": "German Stream K11–12 / English Stream Y12–13",
  "日語部小一至小六": "Japanese Section P1–P6",
  "英日雙語小四至小六": "English-Japanese Bilingual P4–P6",
  "日語部初中一至三": "Japanese Section J1–J3",
  "英語部小一至小六": "International Section P1–P6",
  "法國部雙語 CP 至 CM2": "French Stream Bilingual CP to CM2",
  "法國部初中標準": "French Stream Collège (Standard)",
  "法國部初中其他組別": "French Stream Collège (Other groups)",
  "法國部高中標準": "French Stream Lycée (Standard)",
  "法國部高中其他組別": "French Stream Lycée (Other groups)",
  "英語部 Y1–6": "English Stream Y1–6",
  "英語部 Y7–13": "English Stream Y7–13",
  "韓語部 G1–6": "Korean Section G1–6",
  "韓語部 G7–12": "Korean Section G7–12",
};

const ACADEMIC_YEAR_EN: Record<string, string> = {
  "2026/27": "2026/27",
  "2026曆年": "2026 calendar year",
  "2027曆年／校方公布":
    "2027 calendar year (school published, pending EDB approval)",
  "舊證參考／當屆待確認":
    "Previous certificate reference (confirm current cohort with school)",
};

const LEVY_NOTE_EN: Record<string, string> = {
  ais: "The school fee page still displayed 2025/26 at verification time; G1–12 figures above are previous-certificate references. No debenture. Annual capital levy: HK$12,000 for the first child and HK$8,000 for the second child.",
  ashk: "Annual capital levy option: HK$45,000 in Year 1 for new students and HK$29,500 per year thereafter; one-time lump-sum levy and debenture options are also available.",
  carmel: "Grades 6–12 carry a separate annual capital levy of HK$18,520.",
  cis: "An annual capital levy applies in addition to tuition; confirm other yearly fees for the relevant entry grade.",
  cais: "Annual capital levy of HK$30,000, with individual and corporate capital note options available (note transfers are subject to school conditions).",
  capcl:
    "Families without a qualifying individual capital note pay an annual capital levy of HK$25,000.",
  concordia:
    "Refer to the school's grade-level fee page for current admission and ancillary charges.",
  dbis: "EDB records list a school development fee and capital levy; confirm the applicable option directly with the school.",
  dsc: "Optional summer credit courses are billed separately; the table covers regular full-time tuition only.",
  gsis: "Eligible new students may apply for the non-refundable annual capital levy of HK$40,000 (limited places decided by the school); debenture options are also available.",
  harrow:
    "Families without a qualifying certificate or debenture should budget an additional HK$60,000 annual capital levy; boarding fees are charged separately.",
  hka: "Family debenture face value is HK$630,000. Families choosing the annual capital levy option (HK$32,000/yr) should verify eligibility first.",
  hkis: "Annual capital levy of HK$24,500 plus a one-time HK$15,000 entry fee for new students.",
  "ichk-secondary":
    "Capital levy varies by entry year level and whether the student transfers from a partner primary school.",
  "ichk-hly":
    "One-time capital levy of HK$75,000 plus an annual levy of HK$20,500.",
  jis: "The Japanese and International sections follow different academic calendars and fee schedules. The Japanese section charges an annual facility fee of HK$15,960.",
  kellett:
    "New entrants pay an annual capital levy of HK$40,000; review debenture terms and the HK$500 annual per-family membership fee separately.",
  kcis: "The EDB primary certificate also lists the local section. Refundable seat reservation deposits: HK$20,900 (primary) and HK$25,600 (secondary), subject to study duration and notice terms.",
  kingston:
    "The school's tiered capital levy schedule by entry grade was labeled 2025/26 at verification time; confirm current-cohort amounts before budgeting.",
  kis: "The English stream states no debenture or capital levy is required; check current-cohort notices separately for the Korean stream.",
  lis: "Check campus- and grade-specific school bus and ancillary fee arrangements directly with the school.",
  malvern:
    "Annual capital levy of HK$42,000; holders of qualifying nomination rights follow the applicable nomination terms.",
  nais: "Verify campus- and grade-specific charges outside published tuition directly with the school.",
  nis: "Capital levy is charged by entry term; students joining in Term 1 pay HK$14,620.",
  sris: "EDB fee certificates on file took effect in 2022 or 2023. Confirm current-cohort tuition and the applicable primary division before applying.",
  shrewsbury:
    "Annual capital levy of HK$50,000 for primary students; qualifying capital certificates run for four years with the corresponding exemption.",
  sishk:
    "Personal debenture is generally HK$200,000 (HK$120,000 for Singapore passport holders). Capital levy is charged separately.",
  ths: "Family admission rights and annual levies are administered separately; confirm which arrangement applies to your family.",
  ims: "Annual capital levy option is HK$35,000 per student; nomination rights and capital note options are also available.",
  "ycis-primary":
    "Debenture and payment arrangements follow the school's current-cohort fee schedule.",
  aishk:
    "Annual capital levy of HK$25,000. 2027 figures are as published by the school, which notes annual tuition remains subject to EDB approval.",
  cdnis:
    "Annual capital levy of HK$43,000 applies unless exempted by a qualifying debenture.",
  fis: "Figures show unsubsidised tuition; the school lists HK$163,080/yr after subsidy for International Stream Y1–6. Personal debenture face value is HK$120,000 (refundable per terms), with a non-refundable HK$5,000 administration fee.",
  "yk-pao":
    "The school lists a HK$50,000 capital levy, waived while enrolled at the Kowloon East campus.",
  "esf-bhs":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-bradbury":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-cwbs":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-glenealy":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-island":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-jcsrs":
    "New-entrant ancillary charges apply in addition to published tuition.",
  "esf-kennedy":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-kgv":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-kjs":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-peak":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-qbs":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-stc":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-sjs":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-sis":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-wis":
    "New ESF entrants pay a one-time non-refundable capital levy set by entry year level.",
  "esf-dc": "Annual building levy of HK$8,060.",
  "esf-rchk":
    "One-time capital levy of HK$50,000 for new Year 1 entrants; reduced tiers apply for higher entry years.",
  "ycis-secondary":
    "Confirm applicable debenture and ancillary fee terms directly with the school.",
};

export function getInternationalGradeEn(gradeTc: string): string {
  return GRADE_LABEL_EN[gradeTc] ?? gradeTc;
}

export function getInternationalAcademicYearEn(academicYearTc: string): string {
  return ACADEMIC_YEAR_EN[academicYearTc] ?? academicYearTc;
}

export function getInternationalLevyNoteEn(school: InternationalSchool): string {
  return (
    LEVY_NOTE_EN[school.id] ??
    "Confirm current-cohort capital levy, debenture, and ancillary fee rules directly with the school."
  );
}

export function getInternationalSchoolById(
  id: string,
): InternationalSchool | undefined {
  return INTERNATIONAL_SCHOOLS.find((s) => s.id === id);
}

export function getPeerInternationalSchools(
  school: InternationalSchool,
  limit = 4,
): InternationalSchool[] {
  const curSet = new Set(school.curricula);
  return INTERNATIONAL_SCHOOLS.filter((peer) => peer.id !== school.id)
    .map((peer) => {
      let sharedCurricula = 0;
      for (const c of peer.curricula) {
        if (curSet.has(c)) sharedCurricula += 1;
      }
      const sameRegion = peer.region === school.region ? 1 : 0;
      const feeDiff = Math.abs(peer.minFee - school.minFee);
      return { peer, sharedCurricula, sameRegion, feeDiff };
    })
    .sort((a, b) => {
      if (b.sharedCurricula !== a.sharedCurricula) {
        return b.sharedCurricula - a.sharedCurricula;
      }
      if (b.sameRegion !== a.sameRegion) {
        return b.sameRegion - a.sameRegion;
      }
      return a.feeDiff - b.feeDiff;
    })
    .slice(0, limit)
    .map((item) => item.peer);
}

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
    withCapitalLevyCount: INTERNATIONAL_SCHOOLS.filter((s) => s.hasCapitalLevy).length,
    byRegion,
  };
}

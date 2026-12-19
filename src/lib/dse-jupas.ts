import data from "@/content/dse-jupas-2027.json";

export type DseGrade = "5**" | "5*" | "5" | "4" | "3" | "2" | "1" | "U";
export type ElectiveGrade = DseGrade | "NA";
export type CsdGrade = "A" | "U";
export type UiLocale = "tc" | "sc" | "en";

export const DSE_GRADES: readonly DseGrade[] = [
  "5**",
  "5*",
  "5",
  "4",
  "3",
  "2",
  "1",
  "U",
] as const;

export const DSE_JUPAS_CHECKED_ON = data.checkedOn;
export const DSE_ADMISSION_YEAR = data.admissionYear;

export type UgcSource = {
  label: string;
  url: string;
};

export type UgcUniversity = {
  id: string;
  jupasPrefix: string;
  nameTc: string;
  nameSc: string;
  nameEn: string;
  shortEn: string;
  gerCode: string;
  minCore: { chi: number; eng: number; math: number };
  minElectives: [number, number];
  scaleType: "bonus_8_5" | "standard_7";
  scale: Record<DseGrade, number>;
  exceptionTc?: string;
  exceptionSc?: string;
  exceptionEn?: string;
  noteTc: string;
  noteSc: string;
  noteEn: string;
  flexibleRuleTc: string;
  flexibleRuleSc: string;
  flexibleRuleEn: string;
  sources: UgcSource[];
};

export type JupasKeyDate = {
  id: string;
  date: string;
  timeNote: string;
  titleTc: string;
  titleSc: string;
  titleEn: string;
  sourceUrl: string;
};

export const UGC_UNIVERSITIES = data.universities as UgcUniversity[];
export const JUPAS_2027_KEY_DATES = data.keyDates2027 as JupasKeyDate[];

export type DseInput = {
  chi: DseGrade;
  eng: DseGrade;
  math: DseGrade;
  csd: CsdGrade;
  electives: [ElectiveGrade, ElectiveGrade, ElectiveGrade, ElectiveGrade];
  weights?: {
    eng: number;
    math: number;
    bestElective: number;
  };
};

export type UniversityEvaluation = {
  university: UgcUniversity;
  status: "met" | "flexible_candidate" | "not_met";
  missingItems: { subject: "chi" | "eng" | "math" | "csd" | "e1" | "e2"; got: number | "A" | "U" | "NA"; need: number | "A" }[];
  best5: number;
  best6: number;
};

export type DseEvaluationResult = {
  standardBest5: number;
  standardBest6: number;
  bonusBest5: number;
  bonusBest6: number;
  starBonusDiff5: number;
  starBonusDiff6: number;
  weightedStandardBest5: number;
  weightedBonusBest5: number;
  calculableCount: number;
  universities: UniversityEvaluation[];
};

const LEVEL_RANK: Record<DseGrade, number> = {
  "5**": 7,
  "5*": 6,
  "5": 5,
  "4": 4,
  "3": 3,
  "2": 2,
  "1": 1,
  U: 0,
};

const STANDARD_7_SCALE: Record<DseGrade, number> = {
  "5**": 7,
  "5*": 6,
  "5": 5,
  "4": 4,
  "3": 3,
  "2": 2,
  "1": 1,
  U: 0,
};

const BONUS_8_5_SCALE: Record<DseGrade, number> = {
  "5**": 8.5,
  "5*": 7,
  "5": 5.5,
  "4": 4,
  "3": 3,
  "2": 2,
  "1": 1,
  U: 0,
};

function sumTopN(values: number[], n: number): number {
  const sorted = [...values].sort((a, b) => b - a);
  const total = sorted.slice(0, n).reduce((acc, v) => acc + v, 0);
  return Math.round(total * 100) / 100;
}

function scoreList(input: DseInput, scale: Record<DseGrade, number>): number[] {
  const scores: number[] = [
    scale[input.chi],
    scale[input.eng],
    scale[input.math],
  ];
  for (const el of input.electives) {
    if (el !== "NA") scores.push(scale[el]);
  }
  return scores;
}

function weightedBest5(
  input: DseInput,
  scale: Record<DseGrade, number>,
  weights: { eng: number; math: number; bestElective: number },
): number {
  const electiveScores = input.electives
    .filter((el): el is DseGrade => el !== "NA")
    .map((el) => scale[el])
    .sort((a, b) => b - a);
  const weightedElectives = electiveScores.map((score, idx) =>
    idx === 0 ? score * weights.bestElective : score,
  );
  const all = [
    scale[input.chi],
    scale[input.eng] * weights.eng,
    scale[input.math] * weights.math,
    ...weightedElectives,
  ];
  return sumTopN(all, 5);
}

export function evaluateDseProfile(input: DseInput): DseEvaluationResult {
  const activeElectives = input.electives.filter(
    (el): el is DseGrade => el !== "NA",
  );
  const electiveRanks = activeElectives
    .map((el) => LEVEL_RANK[el])
    .sort((a, b) => b - a);

  const stdScores = scoreList(input, STANDARD_7_SCALE);
  const bonusScores = scoreList(input, BONUS_8_5_SCALE);
  const weights = input.weights ?? { eng: 1, math: 1, bestElective: 1 };

  const standardBest5 = sumTopN(stdScores, 5);
  const standardBest6 = sumTopN(stdScores, 6);
  const bonusBest5 = sumTopN(bonusScores, 5);
  const bonusBest6 = sumTopN(bonusScores, 6);

  const universities: UniversityEvaluation[] = UGC_UNIVERSITIES.map((u) => {
    const missingItems: UniversityEvaluation["missingItems"] = [];
    const chiRank = LEVEL_RANK[input.chi];
    const engRank = LEVEL_RANK[input.eng];
    const mathRank = LEVEL_RANK[input.math];
    const e1Rank = electiveRanks[0] ?? -1;
    const e2Rank = electiveRanks[1] ?? -1;

    if (chiRank < u.minCore.chi) {
      missingItems.push({ subject: "chi", got: chiRank, need: u.minCore.chi });
    }
    if (engRank < u.minCore.eng) {
      missingItems.push({ subject: "eng", got: engRank, need: u.minCore.eng });
    }
    if (mathRank < u.minCore.math) {
      missingItems.push({ subject: "math", got: mathRank, need: u.minCore.math });
    }
    if (input.csd !== "A") {
      missingItems.push({ subject: "csd", got: input.csd, need: "A" });
    }
    if (e1Rank < u.minElectives[0]) {
      missingItems.push({
        subject: "e1",
        got: e1Rank === -1 ? "NA" : e1Rank,
        need: u.minElectives[0],
      });
    }
    if (e2Rank < u.minElectives[1]) {
      missingItems.push({
        subject: "e2",
        got: e2Rank === -1 ? "NA" : e2Rank,
        need: u.minElectives[1],
      });
    }

    let status: UniversityEvaluation["status"];
    if (missingItems.length === 0) {
      status = "met";
    } else if (
      missingItems.length === 1 &&
      missingItems[0].subject !== "csd" &&
      typeof missingItems[0].got === "number" &&
      typeof missingItems[0].need === "number" &&
      missingItems[0].need - missingItems[0].got === 1
    ) {
      status = "flexible_candidate";
    } else {
      status = "not_met";
    }

    const uScores = scoreList(input, u.scale);
    return {
      university: u,
      status,
      missingItems,
      best5: sumTopN(uScores, 5),
      best6: sumTopN(uScores, 6),
    };
  });

  return {
    standardBest5,
    standardBest6,
    bonusBest5,
    bonusBest6,
    starBonusDiff5: Math.round((bonusBest5 - standardBest5) * 100) / 100,
    starBonusDiff6: Math.round((bonusBest6 - standardBest6) * 100) / 100,
    weightedStandardBest5: weightedBest5(input, STANDARD_7_SCALE, weights),
    weightedBonusBest5: weightedBest5(input, BONUS_8_5_SCALE, weights),
    calculableCount: stdScores.length,
    universities,
  };
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function yyyymmdd(iso: string): string {
  return iso.replace(/-/g, "");
}

function nextDayYyyymmdd(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}${mm}${dd}`;
}

export function buildJupas2027Ics(locale: UiLocale): string {
  const calName =
    locale === "en"
      ? "JUPAS 2027 Official Key Dates (hkschool.guide)"
      : locale === "sc"
        ? "JUPAS 2027 官方关键日程（港学荟）"
        : "JUPAS 2027 官方關鍵日程（港學薈）";

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//HK School Guide//JUPAS 2027 Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(calName)}`,
  ];

  for (const item of JUPAS_2027_KEY_DATES) {
    const title =
      locale === "en"
        ? item.titleEn
        : locale === "sc"
          ? item.titleSc
          : item.titleTc;
    const desc = `${title} (${item.timeNote} HKT) - Official source: ${item.sourceUrl}`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:jupas-2027-${item.id}@hkschool.guide`,
      `DTSTAMP:20261220T000000Z`,
      `DTSTART;VALUE=DATE:${yyyymmdd(item.date)}`,
      `DTEND;VALUE=DATE:${nextDayYyyymmdd(item.date)}`,
      `SUMMARY:${escapeIcsText(title)}`,
      `DESCRIPTION:${escapeIcsText(desc)}`,
      `URL:${item.sourceUrl}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

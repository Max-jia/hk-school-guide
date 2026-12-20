import rawData from "@/content/jupas-scores-2026.json";
import { UGC_UNIVERSITIES, type UgcUniversity, type UiLocale } from "@/lib/dse-jupas";

export const JUPAS_UNIVERSITY_IDS = [
  "hku",
  "cuhk",
  "hkust",
  "polyu",
  "cityu",
  "hkbu",
  "lu",
  "eduhk",
] as const;

export type JupasUniversityId = (typeof JUPAS_UNIVERSITY_IDS)[number];

export function isJupasUniversityId(id: string): id is JupasUniversityId {
  return (JUPAS_UNIVERSITY_IDS as readonly string[]).includes(id);
}

export type JupasScoreStatus =
  | "published"
  | "insufficient_data"
  | "new_programme"
  | "restructured"
  | "not_available";

export type JupasProgrammeScore = {
  universityId: JupasUniversityId;
  code: string;
  nameEn: string;
  facultyEn: string;
  scaleType: "bonus_8_5" | "standard_7";
  formulaEn: string;
  upperQuartile: number | null;
  median: number | null;
  lowerQuartile: number | null;
  mean: number | null;
  highestAttainable: number | null;
  weighting2026En: string;
  weighting2027En: string;
  minReq2027En: string;
  preferredSubjectNoteEn: string;
  medianSampleGrades: string;
  lqSampleGrades: string;
  remarksEn: string;
  scoreStatus: JupasScoreStatus;
  scoreStatusTextEn: string | null;
  sourcePdfUrl: string;
};

export type JupasUniversityMeta = {
  id: JupasUniversityId;
  sourcePdfUrl: string;
  primaryMetric: "median" | "mean";
  totalProgrammes: number;
  publishedNumericCount: number;
  scaleType: "bonus_8_5" | "standard_7";
  footnotesEn: string[];
};

export type JupasScoresDataset = {
  checkedOn: string;
  cohort: string;
  totalProgrammes: number;
  totalPublishedNumeric: number;
  universitiesMeta: Record<JupasUniversityId, JupasUniversityMeta>;
  programmes: JupasProgrammeScore[];
};

const DATASET = rawData as JupasScoresDataset;

export const JUPAS_SCORES_CHECKED_ON = DATASET.checkedOn;
export const JUPAS_SCORES_COHORT = DATASET.cohort;
export const JUPAS_SCORES_CSV_PATH = "/data/hk-jupas-admission-scores-2026.csv";
export const JUPAS_ALL_PROGRAMMES = DATASET.programmes;

export function getJupasUniversityMeta(id: JupasUniversityId): JupasUniversityMeta {
  return DATASET.universitiesMeta[id];
}

export function getJupasProgrammesByUniversity(
  id: JupasUniversityId,
): JupasProgrammeScore[] {
  return DATASET.programmes.filter((p) => p.universityId === id);
}

export function getJupasUniversityName(uni: UgcUniversity, locale: UiLocale): string {
  if (locale === "en") return uni.nameEn;
  if (locale === "sc") return uni.nameSc;
  return uni.nameTc;
}

export function getPrimaryScore(p: JupasProgrammeScore): number | null {
  return p.universityId === "hkbu" ? p.mean : p.median;
}

export type JupasUniversityBundle = {
  id: JupasUniversityId;
  university: UgcUniversity;
  meta: JupasUniversityMeta;
  programmes: JupasProgrammeScore[];
  faculties: string[];
  minPrimaryScore: number | null;
  maxPrimaryScore: number | null;
  hasWarning2027: boolean;
};

export function getJupasUniversityBundle(id: JupasUniversityId): JupasUniversityBundle {
  const university = UGC_UNIVERSITIES.find((u) => u.id === id);
  if (!university) {
    throw new Error(`Unknown JUPAS university id: ${id}`);
  }
  const meta = DATASET.universitiesMeta[id];
  const programmes = getJupasProgrammesByUniversity(id);
  const facultySet = new Set<string>();
  const primaryValues: number[] = [];

  for (const p of programmes) {
    if (p.facultyEn) facultySet.add(p.facultyEn);
    const val = getPrimaryScore(p);
    if (typeof val === "number") primaryValues.push(val);
  }

  return {
    id,
    university,
    meta,
    programmes,
    faculties: [...facultySet],
    minPrimaryScore: primaryValues.length ? Math.min(...primaryValues) : null,
    maxPrimaryScore: primaryValues.length ? Math.max(...primaryValues) : null,
    hasWarning2027: id === "cityu" || id === "polyu" || id === "cuhk" || id === "hkbu",
  };
}

export function getJupasGlobalStats() {
  return {
    checkedOn: DATASET.checkedOn,
    cohort: DATASET.cohort,
    totalProgrammes: DATASET.totalProgrammes,
    totalPublishedNumeric: DATASET.totalPublishedNumeric,
    byUniversity: JUPAS_UNIVERSITY_IDS.map((id) => ({
      shortEn: UGC_UNIVERSITIES.find((u) => u.id === id)?.shortEn ?? id.toUpperCase(),
      ...DATASET.universitiesMeta[id],
    })),
  };
}

// 仅用于前端搜索辅助匹配官方英文课程名，绝不改写原始课程名称
export const PROGRAMME_SEARCH_SYNONYMS: Record<string, string[]> = {
  医学: ["medicine", "mbbs", "mbchb", "medical"],
  醫學: ["medicine", "mbbs", "mbchb", "medical"],
  医科: ["medicine", "mbbs", "mbchb"],
  牙医: ["dental", "dentistry"],
  牙醫: ["dental", "dentistry"],
  药剂: ["pharmacy", "pharmacology"],
  藥劑: ["pharmacy", "pharmacology"],
  护理: ["nursing"],
  護理: ["nursing"],
  兽医: ["veterinary"],
  獸醫: ["veterinary"],
  法律: ["laws", "llb", "law"],
  金融: ["finance", "quantitative finance", "fintech"],
  会计: ["accounting", "accountancy"],
  會計: ["accounting", "accountancy"],
  商科: ["business", "bba", "commerce"],
  经济: ["economics"],
  經濟: ["economics"],
  工程: ["engineering", "beng"],
  计算机: ["computer", "computing"],
  計算機: ["computer", "computing"],
  电脑: ["computer", "computing"],
  電腦: ["computer", "computing"],
  人工智能: ["artificial intelligence", "ai"],
  数据科学: ["data science", "data analytics"],
  數據科學: ["data science", "data analytics"],
  建筑: ["architectural", "architecture"],
  建築: ["architectural", "architecture"],
  教育: ["education", "bed"],
  心理: ["psychology"],
  传媒: ["journalism", "communication", "media"],
  傳媒: ["journalism", "communication", "media"],
  社工: ["social work"],
  放射: ["radiography"],
  物理治疗: ["physiotherapy"],
  物理治療: ["physiotherapy"],
  职业治疗: ["occupational therapy"],
  職業治療: ["occupational therapy"],
  中医: ["chinese medicine"],
  中醫: ["chinese medicine"],
  生物医学: ["biomedical"],
  生物醫學: ["biomedical"],
  测量: ["surveying"],
  測量: ["surveying"],
  环球商业: ["global business", "ibgm"],
  環球商業: ["global business", "ibgm"],
};

export function uniScoreBasisLabel(id: JupasUniversityId, locale: UiLocale): string {
  const map: Record<JupasUniversityId, { tc: string; sc: string; en: string }> = {
    hku: {
      tc: "8.5 分制 · 顯示 UQ／中位數／LQ",
      sc: "8.5 分制 · 显示 UQ／中位数／LQ",
      en: "8.5-pt scale · UQ / Median / LQ",
    },
    cuhk: {
      tc: "8.5 分制*（醫學 7 分制）· UQ／M／LQ＋實錄等級",
      sc: "8.5 分制*（医学 7 分制）· UQ／M／LQ＋实录等级",
      en: "8.5-pt* (MBChB 7-pt) · UQ / M / LQ + grades",
    },
    hkust: {
      tc: "8.5 分制 · 最高可達／中位數／LQ",
      sc: "8.5 分制 · 最高可达／中位数／LQ",
      en: "8.5-pt scale · Max / Median / LQ",
    },
    polyu: {
      tc: "8.5 分制 × 權重（~150–350 量級）· 均分／M／LQ",
      sc: "8.5 分制 × 权重（~150–350 量级）· 均分／M／LQ",
      en: "8.5-pt × weighting (~150–350) · Mean / M / LQ",
    },
    cityu: {
      tc: "8.5 分制 · 中位數／LQ（2027 改公式）",
      sc: "8.5 分制 · 中位数／LQ（2027 改公式）",
      en: "8.5-pt scale · Median / LQ (2027 formula revised)",
    },
    hkbu: {
      tc: "7 分制 · 官方公布加權 Best 5 均分（Mean）",
      sc: "7 分制 · 官方公布加权 Best 5 均分（Mean）",
      en: "7-pt scale · Weighted Best 5 Mean + grade profiles",
    },
    lu: {
      tc: "7 分制 · 中位數／LQ（獨立單科統計）",
      sc: "7 分制 · 中位数／LQ（独立单科统计）",
      en: "7-pt scale · Median / LQ (per-subject stats)",
    },
    eduhk: {
      tc: "7 分制 · LQ／中位數＋2027 科目比重",
      sc: "7 分制 · LQ／中位数＋2027 科目比重",
      en: "7-pt scale · LQ / Median + 2027 weightings",
    },
  };
  return map[id][locale];
}

export function uniWarningText(id: JupasUniversityId, locale: UiLocale): string | null {
  if (id === "polyu") {
    return locale === "en"
      ? "Scale Notice: PolyU multiplies 8.5-point subject grades by programme weights (5, 7, or 10), producing totals around 150–350. Never compare PolyU's raw numbers directly with other universities."
      : locale === "sc"
        ? "口径提醒：理大将 8.5 分制科目再乘以课程权重（5／7／10），总分处于约 150–350 量级，不可与其他 7 所大学直接横向比大小。"
        : "口徑提醒：理大將 8.5 分制科目再乘以課程權重（5／7／10），總分處於約 150–350 量級，不可與其他 7 所大學直接橫向比大小。";
  }
  if (id === "cityu") {
    return locale === "en"
      ? "2027 Formula Change: Per CityUHK's official PDF, 2027 entry standardises calculation to 5 subjects (vs. 4 or 5 in 2026) and streamlines weightings from 5 tiers (1.0–2.5) to 3 tiers (1.0/1.25/1.5). 2026 scores are historical reference only."
      : locale === "sc"
        ? "2027 公式调整提醒：按城大官方 PDF，2027 入学统一按 5 科计分（2026 为 4 或 5 科），且科目权重由 5 档（1.0–2.5）精简为 3 档（1.0／1.25／1.5），2026 历史分数不可直接套算 2027。"
        : "2027 公式調整提醒：按城大官方 PDF，2027 入學統一按 5 科計分（2026 為 4 或 5 科），且科目權重由 5 檔（1.0–2.5）精簡為 3 檔（1.0／1.25／1.5），2026 歷史分數不可直接套算 2027。";
  }
  if (id === "hkbu") {
    return locale === "en"
      ? "Metric Notice: HKBU's official PDF publishes the weighted Best 5 Mean score (average), while the Median and Lower Quartile rows show individual subject level profiles rather than a separate total."
      : locale === "sc"
        ? "口径提醒：浸大官方 PDF 公布的是加权 Best 5 均分（Mean），其 Median 与 Lower Quartile 行列示的是单科成绩示例，而非另一组总分数值。"
        : "口徑提醒：浸大官方 PDF 公布的是加權 Best 5 均分（Mean），其 Median 與 Lower Quartile 行列示的是單科成績示例，而非另一組總分數值。";
  }
  if (id === "cuhk") {
    return locale === "en"
      ? "Scale Exception: Most CUHK programmes use the 8.5-point bonus scale, while JS4501 (MBChB) and JS4502 (MBChB-GPS) retain the standard 7-point scale (5**=7, 5*=6, 5=5)."
      : locale === "sc"
        ? "计分制例外：中大大多数学位采 8.5 加分制，但 JS4501（内外全科医学士）与 JS4502（环球医学领袖培训专修组别）保留传统 7 分制。"
        : "計分制例外：中大大多數學位採 8.5 加分制，但 JS4501（內外全科醫學士）與 JS4502（環球醫學領袖培訓專修組別）保留傳統 7 分制。";
  }
  return null;
}

export function formatScoreNum(v: number | null | undefined): string {
  if (v === null || v === undefined) return "—";
  return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, "");
}

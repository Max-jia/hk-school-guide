import secondary from "@/content/selection-secondary.json";
import events from "@/content/selection-events.json";
import districts from "@/content/districts.json";
import { L, type Locale } from "@/lib/i18n";

export const S1_OFFICIAL_DATES = {
  sourceUrl:
    "https://www.edb.gov.hk/attachment/tc/edu-system/primary-secondary/spa-systems/secondary-spa/general-info/DP_Notes_SSPA2027_TC.pdf",
  dpApply: "2027-01-04 至 2027-01-18",
  tiiApply: "2027-01-04 至 2027-01-20",
  offerNotice: "2027-03-31",
  dssCutoff: "2027-04-08",
  finalResult: "2027-07-06",
} as const;

// Explicit 1-to-1 mapping from the 40 verified 2027 S1 interview guides to selection-secondary school IDs.
export const S1_INTERVIEW_GUIDE_BY_ID: Record<number, string> = {
  2: "dbs-s1-interview-2027",
  3: "dgs-s1-interview-2027",
  5: "plk-centenary-li-shiu-chung-s1-interview-2027",
  7: "plk-no1-wh-cheung-s1-interview-2027",
  27: "belilios-public-school-s1-interview-2027",
  28: "evangel-college-s1-interview-2027",
  50: "good-hope-s1-interview-2027",
  109: "hkuga-college-s1-interview-2027",
  120: "kwun-tong-maryknoll-college-s1-interview-2027",
  128: "queens-college-s1-interview-2027",
  145: "carmel-pak-u-secondary-s1-interview-2027",
  148: "carmel-secondary-school-s1-interview-2027",
  154: "sacred-heart-canossian-college-s1-interview-2027",
  177: "la-salle-s1-interview-2027",
  178: "st-pauls-school-lam-tin-s1-interview-2027",
  205: "hoi-ping-chamber-of-commerce-s1-interview-2027",
  211: "marymount-secondary-school-s1-interview-2027",
  213: "maryknoll-convent-school-s1-interview-2027",
  219: "munsang-college-s1-interview-2027",
  247: "tsuen-wan-government-secondary-s1-interview-2027",
  264: "shatin-pui-ying-college-s1-interview-2027",
  273: "st-pauls-convent-s1-interview-2027",
  275: "spcc-s1-interview-2027",
  283: "skh-tang-shiu-kin-s1-interview-2027",
  288: "skh-lam-woo-s1-interview-2027",
  296: "skh-tsang-shiu-tim-s1-interview-2027",
  298: "st-clares-girls-school-s1-interview-2027",
  303: "st-marks-school-s1-interview-2027",
  309: "st-joseph-s-college-s1-interview-2027",
  311: "st-stephens-girls-college-s1-interview-2027",
  315: "sing-yin-secondary-school-s1-interview-2027",
  372: "wah-yan-college-hong-kong-s1-interview-2027",
  375: "hkbuas-wong-kam-fai-s1-interview-2027",
  379: "pui-ching-middle-school-s1-interview-2027",
  389: "hong-kong-true-light-s1-interview-2027",
  399: "heep-yunn-s1-interview-2027",
  418: "ying-wa-college-s1-interview-2027",
  419: "kings-college-s1-interview-2027",
  420: "g-t-ellen-yeung-college-s1-interview-2027",
  431: "true-light-girls-college-s1-interview-2027",
};

export type S1InterviewSlot = {
  date: string;
  what: string;
  note: string;
  source: string;
};

export type S1MatcherExam = {
  cohort: string;
  results: string[];
  question: string;
  refs: [string, string][];
  article: string;
};

export type S1MatcherSchool = {
  id: number;
  name: string;
  district: string;
  districtSlug: string;
  kind: string;
  sex: string;
  classes: string;
  dp: string;
  central: string;
  isParticipatingDp: boolean;
  isTiI: boolean;
  en: string;
  mix: string;
  cn: string;
  mathEn: boolean;
  mathMix: boolean;
  outcomeScope: string;
  hasDegreeEnrolled: boolean;
  exam: S1MatcherExam | null;
  outcomeGapNote: string;
  slug: string;
  report: string;
  interviewGuide: string;
  interviews: S1InterviewSlot[];
  searchText: string;
};

export type S1MatcherDistrict = {
  slug: string;
  label: string;
};

const districtSlugByZh = new Map(districts.map((d) => [d.zh, d.slug]));

export function getS1MatcherDistricts(locale: Locale): S1MatcherDistrict[] {
  return districts.map((d) => ({
    slug: d.slug,
    label: L(d.zh, locale),
  }));
}

export function getS1MatcherSchools(locale: Locale): S1MatcherSchool[] {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const eventsBySchool = new Map<string, S1InterviewSlot[]>();

  for (const ev of events) {
    if (!ev.what.includes("中一") && !ev.guide.includes("s1-interview")) continue;
    const list = eventsBySchool.get(ev.school) ?? [];
    list.push({
      date: ev.start,
      what: t(ev.what),
      note: t(ev.note),
      source: ev.source,
    });
    eventsBySchool.set(ev.school, list);
  }

  return secondary.map((s) => {
    const isParticipatingDp = s.dp === "接受自行分配申請";
    const isTiI = s.id === 361 || s.name.includes("體藝");
    const interviewGuide = S1_INTERVIEW_GUIDE_BY_ID[s.id] ?? "";
    const interviews = eventsBySchool.get(s.name) ?? [];
    const exam: S1MatcherExam | null = s.exam
      ? {
          cohort: t(s.exam.cohort),
          results: s.exam.results.map((r) => t(r)),
          question: t(s.exam.question),
          refs: s.exam.refs.map(([href, label]) => [href, t(label)]),
          article: s.exam.article,
        }
      : null;

    return {
      id: s.id,
      name: t(s.name),
      district: t(s.district),
      districtSlug: districtSlugByZh.get(s.district) ?? "",
      kind: t(s.kind),
      sex: t(s.sex),
      classes: s.classes,
      dp: t(s.dp || (s.central === "不參加統一派位" ? "非參加派位直資（校本申請）" : "未列")),
      central: t(s.central),
      isParticipatingDp,
      isTiI,
      en: t(s.en),
      mix: t(s.mix),
      cn: t(s.cn),
      mathEn: s.en.includes("數學"),
      mathMix: s.mix.includes("數學"),
      outcomeScope: t(s.outcomeScope || ""),
      hasDegreeEnrolled: s.outcomeScope === "學士入讀人數或比例",
      exam,
      outcomeGapNote: s.outcomeGap?.note ? t(s.outcomeGap.note) : "",
      slug: s.slug,
      report: s.report,
      interviewGuide,
      interviews,
      searchText: `${s.name} ${L(s.name, "sc")} ${s.district} ${L(s.district, "sc")}`.toLowerCase(),
    };
  });
}

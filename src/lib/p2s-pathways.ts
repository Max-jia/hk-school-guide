import primaryData from "@/content/selection-primary.json";
import secondaryData from "@/content/selection-secondary.json";
import historyData from "@/content/p1-allocation-history.json";
import districtsData from "@/content/districts.json";
import { secondaryInterviewGuides } from "@/lib/secondary-interview-guides";
import { L, type Locale } from "@/lib/i18n";

export type LinkageType = "through-train" | "direct" | "feeder";
export type SecondaryMoiTier = "emi" | "mix" | "cmi" | "unlisted";

export interface LinkedSecondaryInfo {
  rawName: string;
  matched: boolean;
  name: string;
  slug: string | null;
  kindRaw: string;
  kindLabel: string;
  districtLabel: string;
  classes: number;
  moiTier: SecondaryMoiTier;
  moiLabel: string;
  outcomeScopeRaw: string;
  outcomeScopeLabel: string;
  cohortLabel: string;
  resultSummaryLabel: string;
  reportSlug: string;
  interviewGuideSlug: string | null;
  isDegreeEnrolledEvidence: boolean;
}

export interface PrimaryPathwayItem {
  id: string;
  slug: string;
  name: string;
  districtSlug: string;
  districtLabel: string;
  net: string;
  netPartBTop3Pct2025: number | null;
  kindRaw: string;
  kindLabel: string;
  sexRaw: string;
  sexLabel: string;
  langLabel: string;
  amount: number;
  feeCertLabel: string;
  assessP1Tests: number;
  assessP1Exams: number;
  isZeroExamP1: boolean;
  reportSlug: string;
  linkageType: LinkageType;
  linkageLabel: string;
  linkageRuleLabel: string;
  linkedSecondaries: LinkedSecondaryInfo[];
  hasEmiSecondary: boolean;
  hasDegreeEvidenceSecondary: boolean;
  searchKey: string;
}

export interface P2SDistrictOption {
  slug: string;
  label: string;
  count: number;
}

export interface P2SPathwaysBundle {
  summary: {
    totalPrimary: number;
    countsByType: Record<LinkageType, number>;
    freeGovAidedCount: number;
    dssPrivateCount: number;
    zeroExamP1Count: number;
    hasEmiSecondaryCount: number;
    hasDegreeEvidenceCount: number;
    totalSecondaryRefs: number;
    matchedSecondaryRefs: number;
    unmatchedSecondaryRefs: number;
  };
  districts: P2SDistrictOption[];
  items: PrimaryPathwayItem[];
}

type PrimaryRaw = (typeof primaryData)[number];
type SecondaryRaw = (typeof secondaryData)[number];

const EXACT_SECONDARY_ALIASES: Readonly<Record<string, string>> = {
  "匯基書院（東九龍）": "滙基書院（東九龍）",
  "伊利沙伯官立中學": "伊利沙伯中學",
  "九龍工業中學": "九龍工業學校",
  "梁文燕紀念中學": "梁文燕紀念中學（沙田）",
  "天水圍循道衛理中學": "天水圍循道衞理中學",
};

const LINKAGE_META: Record<
  LinkageType,
  { zh: string; rule: string; rank: number }
> = {
  "through-train": {
    zh: "一條龍",
    rule: "小六選擇直升可 100% 升讀結龍中學",
    rank: 0,
  },
  direct: {
    zh: "直屬",
    rule: "扣除重讀及自行位後最多預留 85% 統一學位（Band 1/2）",
    rank: 1,
  },
  feeder: {
    zh: "聯繫",
    rule: "扣除重讀及自行位後最多預留 25% 統一學位（Band 1/2）",
    rank: 2,
  },
};

function resolveSecondaryRecord(
  rawName: string,
  primaryName: string,
  secMap: Map<string, SecondaryRaw>,
): SecondaryRaw | undefined {
  if (rawName === "本校" && primaryName.includes("王錦輝")) {
    return secMap.get("香港浸會大學附屬學校王錦輝中小學");
  }
  const canonical = EXACT_SECONDARY_ALIASES[rawName] ?? rawName;
  return secMap.get(canonical);
}

function classifySecMoi(s: SecondaryRaw): {
  tier: "emi" | "mix" | "cmi";
  zh: string;
} {
  if ((s.en ?? "").includes("數學")) return { tier: "emi", zh: "英文欄列數學" };
  if ((s.mix ?? "").includes("數學")) return { tier: "mix", zh: "僅班組欄列數學" };
  return { tier: "cmi", zh: "兩欄未列數學" };
}

export function getPrimaryToSecondaryPathways(
  locale: Locale,
): P2SPathwaysBundle {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));

  const secByName = new Map<string, SecondaryRaw>();
  for (const s of secondaryData) {
    secByName.set(s.name, s);
  }

  const districtSlugByZh = new Map<string, string>();
  for (const d of districtsData) {
    districtSlugByZh.set(d.zh, d.slug);
  }

  const partBByNet = new Map<string, number>();
  for (const row of historyData.netResultsByYear["2025"] ?? []) {
    const base = row.homeNetTop3 + row.homeNet4to10 + row.homeNetBeyond10;
    if (base > 0) {
      partBByNet.set(
        String(row.net),
        Math.round((row.homeNetTop3 / base) * 1000) / 10,
      );
    }
  }

  const countsByType: Record<LinkageType, number> = {
    "through-train": 0,
    direct: 0,
    feeder: 0,
  };
  let freeGovAidedCount = 0;
  let dssPrivateCount = 0;
  let zeroExamP1Count = 0;
  let hasEmiSecondaryCount = 0;
  let hasDegreeEvidenceCount = 0;
  let totalSecondaryRefs = 0;
  let matchedSecondaryRefs = 0;
  let unmatchedSecondaryRefs = 0;

  const districtCountMap = new Map<string, number>();
  const items: PrimaryPathwayItem[] = [];

  for (const p of primaryData as PrimaryRaw[]) {
    if (!p.route || !p.route.trim()) continue;
    const [prefix, rhs = ""] = p.route.split("：", 2);
    const linkageType: LinkageType =
      prefix === "一條龍"
        ? "through-train"
        : prefix === "直屬"
          ? "direct"
          : "feeder";
    countsByType[linkageType] += 1;

    const secNames = rhs
      .split(/[、,，；;]/)
      .map((x) => x.trim())
      .filter(Boolean);

    const linkedSecondaries: LinkedSecondaryInfo[] = [];
    const secSearchTokens: string[] = [];

    for (const rawName of secNames) {
      totalSecondaryRefs += 1;
      const matched = resolveSecondaryRecord(rawName, p.name, secByName);
      if (matched) {
        matchedSecondaryRefs += 1;
        const moi = classifySecMoi(matched);
        const scopeRaw = matched.outcomeScope || "尚待補證";
        const results = matched.exam?.results ?? [];
        const guideKey = matched.report || matched.slug;
        const interviewGuideSlug = secondaryInterviewGuides[guideKey] ?? null;

        linkedSecondaries.push({
          rawName,
          matched: true,
          name: t(matched.name),
          slug: matched.slug,
          kindRaw: matched.kind,
          kindLabel: t(matched.kind),
          districtLabel: t(matched.district),
          classes: Number.parseInt(String(matched.classes || "0"), 10) || 0,
          moiTier: moi.tier,
          moiLabel: t(moi.zh),
          outcomeScopeRaw: scopeRaw,
          outcomeScopeLabel: t(scopeRaw),
          cohortLabel: t(matched.exam?.cohort ?? ""),
          resultSummaryLabel: t(results[0] ?? ""),
          reportSlug: matched.report || "",
          interviewGuideSlug,
          isDegreeEnrolledEvidence: scopeRaw === "學士入讀人數或比例",
        });
        secSearchTokens.push(matched.name, L(matched.name, "sc"));
      } else {
        unmatchedSecondaryRefs += 1;
        const displayRaw = rawName === "本校" ? p.name : rawName;
        linkedSecondaries.push({
          rawName,
          matched: false,
          name: t(displayRaw),
          slug: null,
          kindRaw: "私立/國際",
          kindLabel: t("私立／國際"),
          districtLabel: t(p.district),
          classes: 0,
          moiTier: "unlisted",
          moiLabel: t("非《中學概覽》名冊校"),
          outcomeScopeRaw: "未納入官津直資名冊",
          outcomeScopeLabel: t("未納入官津直資《中學概覽》名冊"),
          cohortLabel: "",
          resultSummaryLabel: "",
          reportSlug: "",
          interviewGuideSlug: null,
          isDegreeEnrolledEvidence: false,
        });
        secSearchTokens.push(displayRaw, L(displayRaw, "sc"));
      }
    }

    const hasEmiSecondary = linkedSecondaries.some((s) => s.moiTier === "emi");
    const hasDegreeEvidenceSecondary = linkedSecondaries.some(
      (s) => s.isDegreeEnrolledEvidence,
    );
    if (hasEmiSecondary) hasEmiSecondaryCount += 1;
    if (hasDegreeEvidenceSecondary) hasDegreeEvidenceCount += 1;

    if (p.kind === "資助" || p.kind === "官立") freeGovAidedCount += 1;
    else dssPrivateCount += 1;

    const assessTests = Number.parseInt(p.assess?.[0] ?? "0", 10) || 0;
    const assessExams = Number.parseInt(p.assess?.[1] ?? "0", 10) || 0;
    const isZeroExamP1 = assessTests === 0 && assessExams === 0;
    if (isZeroExamP1) zeroExamP1Count += 1;

    const districtSlug = districtSlugByZh.get(p.district) ?? p.district;
    districtCountMap.set(
      districtSlug,
      (districtCountMap.get(districtSlug) ?? 0) + 1,
    );

    const netVal = p.net || "";
    const meta = LINKAGE_META[linkageType];
    const searchParts = [
      p.name,
      L(p.name, "sc"),
      p.district,
      L(p.district, "sc"),
      netVal ? `${netVal}網` : "",
      netVal ? `${netVal}网` : "",
      p.kind,
      ...secSearchTokens,
    ].filter(Boolean);

    items.push({
      id: p.id,
      slug: p.slug,
      name: t(p.name),
      districtSlug,
      districtLabel: t(p.district),
      net: netVal,
      netPartBTop3Pct2025: netVal ? (partBByNet.get(netVal) ?? null) : null,
      kindRaw: p.kind,
      kindLabel: t(p.kind),
      sexRaw: p.sex,
      sexLabel: t(p.sex),
      langLabel: t(p.lang),
      amount: p.amount || 0,
      feeCertLabel: p.cert ? t(p.cert) : "",
      assessP1Tests: assessTests,
      assessP1Exams: assessExams,
      isZeroExamP1,
      reportSlug: p.report || "",
      linkageType,
      linkageLabel: t(meta.zh),
      linkageRuleLabel: t(meta.rule),
      linkedSecondaries,
      hasEmiSecondary,
      hasDegreeEvidenceSecondary,
      searchKey: searchParts.join("|").toLowerCase(),
    });
  }

  items.sort(
    (a, b) =>
      LINKAGE_META[a.linkageType].rank - LINKAGE_META[b.linkageType].rank ||
      a.amount - b.amount ||
      a.name.localeCompare(b.name, "zh-Hant"),
  );

  const districts: P2SDistrictOption[] = districtsData
    .map((d) => ({
      slug: d.slug,
      label: t(d.zh),
      count: districtCountMap.get(d.slug) ?? 0,
    }))
    .filter((d) => d.count > 0);

  return {
    summary: {
      totalPrimary: items.length,
      countsByType,
      freeGovAidedCount,
      dssPrivateCount,
      zeroExamP1Count,
      hasEmiSecondaryCount,
      hasDegreeEvidenceCount,
      totalSecondaryRefs,
      matchedSecondaryRefs,
      unmatchedSecondaryRefs,
    },
    districts,
    items,
  };
}

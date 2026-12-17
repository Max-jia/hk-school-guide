import kgData from "@/content/selection-kg.json";
import primaryData from "@/content/selection-primary.json";
import primaryFeeData from "@/content/primary-fee-history.json";
import secondaryData from "@/content/selection-secondary.json";
import secondaryDirData from "@/content/secondary-school-directory-2025-2026.json";
import { L, type Locale } from "@/lib/i18n";

export interface CostKgOption {
  optionKey: string;
  slug: string;
  name: string;
  districtLabel: string;
  annualFee: number;
  feeNoteLabel: string;
  basisLabel: string;
  officialUrl: string;
  searchKey: string;
}

export interface CostPrimaryOption {
  optionKey: string;
  id: string;
  slug: string | null;
  reportSlug: string;
  name: string;
  kindLabel: string;
  districtLabel: string;
  annualFee: number;
  certDate: string;
  fiveYearPct: number;
  certPdfUrl: string;
  profileUrl: string;
  searchKey: string;
}

export interface CostSecondaryOption {
  id: string;
  slug: string | null;
  reportSlug: string;
  name: string;
  districtLabel: string;
  feesByLevel: [number, number, number, number, number, number];
  sixYearTotal: number;
  remissionSummary: string;
  profileUrl: string;
  searchKey: string;
}

export interface CostRoutePreset {
  id: string;
  label: string;
  desc: string;
  kgMode: "free" | "school";
  kgSlug: string | null;
  primaryMode: "free" | "school";
  primaryId: string | null;
  secondaryMode: "free" | "school";
  secondaryId: string | null;
}

export interface EducationCostBundle {
  kgs: CostKgOption[];
  primaries: CostPrimaryOption[];
  secondaries: CostSecondaryOption[];
  presets: CostRoutePreset[];
}

export function parseMoney(val: unknown): number {
  if (typeof val === "number") {
    return Number.isFinite(val) ? Math.round(val) : 0;
  }
  if (typeof val !== "string") return 0;
  const trimmed = val.trim();
  if (!trimmed || trimmed === "None" || trimmed === "免費" || trimmed === "-") {
    return 0;
  }
  const m = trimmed.match(/[\d,]+/);
  if (!m) return 0;
  const num = Number.parseInt(m[0].replaceAll(",", ""), 10);
  return Number.isFinite(num) ? num : 0;
}

type PrimaryRaw = (typeof primaryData)[number];
type SecondaryRaw = (typeof secondaryData)[number];

export function getEducationCostBundle(locale: Locale): EducationCostBundle {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));

  const primaryById = new Map<string, PrimaryRaw>();
  for (const p of primaryData as PrimaryRaw[]) {
    if (p.id) primaryById.set(p.id, p);
  }

  const secondaryByTcName = new Map<string, SecondaryRaw>();
  for (const s of secondaryData as SecondaryRaw[]) {
    if (s.name) secondaryByTcName.set(s.name, s);
  }

  // 1) 716 KG Campuses
  const kgSlugCounts = new Map<string, number>();
  const kgs: CostKgOption[] = kgData.map((k) => {
    const count = (kgSlugCounts.get(k.slug) ?? 0) + 1;
    kgSlugCounts.set(k.slug, count);
    const optionKey = count === 1 ? k.slug : `${k.slug}-${count}`;
    const annualFee = parseMoney(k.day);
    const feeNote = k.day
      ? k.day
      : k.free
        ? `半日班：${k.free}`
        : "免費";
    const scName = L(k.name, "sc");
    const scDist = L(k.district, "sc");
    return {
      optionKey,
      slug: k.slug,
      name: t(k.name),
      districtLabel: t(k.district),
      annualFee,
      feeNoteLabel: t(feeNote),
      basisLabel: t(k.basis || "全年學費"),
      officialUrl: k.url,
      searchKey: `${k.name}|${scName}|${k.district}|${scDist}|${k.slug}`.toLowerCase(),
    };
  });

  // 2) 93 Direct Subsidy & Private Primary Schools with positive EDB certificate fee
  const primaryIdCounts = new Map<string, number>();
  const primaries: CostPrimaryOption[] = primaryFeeData.rows
    .filter((r) => typeof r.cert === "number" && r.cert > 0)
    .map((r) => {
      const count = (primaryIdCounts.get(r.id) ?? 0) + 1;
      primaryIdCounts.set(r.id, count);
      const optionKey = count === 1 ? r.id : `${r.id}-${count}`;
      const matched = primaryById.get(r.id);
      const scName = L(r.name, "sc");
      const distZh = matched?.district ?? "";
      const scDist = distZh ? L(distZh, "sc") : "";
      const annualFee = typeof r.cert === "number" ? r.cert : 0;
      return {
        optionKey,
        id: r.id,
        slug: matched?.slug ?? null,
        reportSlug: matched?.report ?? "",
        name: t(r.name),
        kindLabel: t(r.kind),
        districtLabel: t(distZh),
        annualFee,
        certDate: r.date,
        fiveYearPct: r.span?.pct ?? 0,
        certPdfUrl: `https://applications.edb.gov.hk/schoolsearch/schoolfee/${r.id}.pdf`,
        profileUrl: r.profile,
        searchKey: `${r.name}|${scName}|${distZh}|${scDist}|${r.search}`.toLowerCase(),
      };
    })
    .sort((a, b) => b.annualFee - a.annualFee || a.name.localeCompare(b.name, "zh-Hant"));

  // 3) 56 DSS Secondary Schools with S1-S6 official fees
  const secondaries: CostSecondaryOption[] = secondaryDirData.schools
    .filter((s) => s.schoolType === "DSS")
    .map((s) => {
      const tcName = s.names.tc;
      const scName = s.names.sc || L(tcName, "sc");
      const matched = secondaryByTcName.get(tcName);
      const feesObj = (s.annualTuitionFeesHKD ?? {}) as Record<string, unknown>;
      const feesByLevel: [number, number, number, number, number, number] = [
        parseMoney(feesObj.S1),
        parseMoney(feesObj.S2),
        parseMoney(feesObj.S3),
        parseMoney(feesObj.S4),
        parseMoney(feesObj.S5),
        parseMoney(feesObj.S6),
      ];
      const sixYearTotal = feesByLevel.reduce((acc, v) => acc + v, 0);
      const dirDist =
        typeof s.district === "string" ? s.district : (s.district?.tc ?? "");
      const distZh = matched?.district ?? dirDist;
      const scDist = distZh ? L(distZh, "sc") : "";
      const rawRemission = typeof s.feeRemission === "string" ? s.feeRemission : "";
      const remissionShort =
        rawRemission.length > 140
          ? rawRemission.slice(0, 140).trim() + "…"
          : rawRemission;

      return {
        id: s.id,
        slug: matched?.slug ?? null,
        reportSlug: matched?.report ?? "",
        name: t(tcName),
        districtLabel: t(distZh),
        feesByLevel,
        sixYearTotal,
        remissionSummary: t(remissionShort),
        profileUrl: s.id ? `https://www.chsc.hk/ssp2026/` : "",
        searchKey: `${tcName}|${scName}|${s.names.en || ""}|${distZh}|${scDist}`.toLowerCase(),
      };
    })
    .sort((a, b) => b.sixYearTotal - a.sixYearTotal || a.name.localeCompare(b.name, "zh-Hant"));

  const presets: CostRoutePreset[] = [
    {
      id: "all-free",
      label: t("全官津免費路線"),
      desc: t("半日免費幼稚園 ＋ 官立／資助小學 ＋ 官立／資助中學（純學費 HK$0）"),
      kgMode: "free",
      kgSlug: null,
      primaryMode: "free",
      primaryId: null,
      secondaryMode: "free",
      secondaryId: null,
    },
    {
      id: "gov-to-dgs",
      label: t("官津小學＋傳統直資中學（女拔）"),
      desc: t("半日免費幼稚園 ＋ 官津小學 ＋ 拔萃女書院 S1–S6（HK$42,000/年）"),
      kgMode: "free",
      kgSlug: null,
      primaryMode: "free",
      primaryId: null,
      secondaryMode: "school",
      secondaryId: "diocesan-girls-school-f09223",
    },
    {
      id: "dbs-through",
      label: t("熱門直資一條龍（男拔附小＋男拔）"),
      desc: t("半日免費幼稚園 ＋ 拔萃男書院附屬小學 P1–P6 ＋ 拔萃男書院 S1–S6"),
      kgMode: "free",
      kgSlug: null,
      primaryMode: "school",
      primaryId: "510777",
      secondaryMode: "school",
      secondaryId: "diocesan-boys-school-aeaf72",
    },
    {
      id: "spcc-route",
      label: t("全日收費幼園＋聖保羅男女一條龍"),
      desc: t("啓基幼稚園（全日）＋ 聖保羅男女中學附屬小學 ＋ 聖保羅男女中學"),
      kgMode: "school",
      kgSlug: "chan-s-creative-kindergarten-624918",
      primaryMode: "school",
      primaryId: "514187",
      secondaryMode: "school",
      secondaryId: "st-paul-s-co-educational-college-5d38cf",
    },
  ];

  return { kgs, primaries, secondaries, presets };
}

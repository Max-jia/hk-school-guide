import boundariesData from "@/content/p1-net-boundaries-lookup.json";
import mapSvgData from "@/content/p1-net-map-svg.json";
import p1NetsData from "@/content/p1-nets.json";
import p1HistoryData from "@/content/p1-allocation-history.json";
import selectionPrimaryData from "@/content/selection-primary.json";
import { estates } from "@/lib/estate-school-nets";
import { primaryNetArticles } from "@/lib/blog-clusters";
import { L, type Locale } from "@/lib/i18n";

export type RegionKey = "hk" | "kln" | "nt";

export interface NetSchoolSummary {
  no: string;
  name: string;
  slug: string | null;
  reportSlug: string | null;
  finance: string;
  gender: string;
  quota: number;
  throughTrain: string;
}

export interface NetAllocationStats {
  year: number;
  homeNetTop3: number;
  homeNet4to10: number;
  homeNetBeyond10: number;
  centralSubtotal: number;
  discretionarySubtotal: number;
  totalAllocated: number;
  partBHomeTop3Rate: number;
}

export interface NetEstateRef {
  slug: string;
  name: string;
  english: string;
}

export interface SchoolNetDetail {
  net: number;
  region: RegionKey;
  area: string;
  areaEn: string;
  schoolCount: number;
  totalDiscretionaryQuota: number;
  articleSlug: string | null;
  stats2025: NetAllocationStats | null;
  stats2024: NetAllocationStats | null;
  schools: NetSchoolSummary[];
  estates: NetEstateRef[];
}

export interface NetSvgFeature {
  net: number;
  region: RegionKey;
  cx: number;
  cy: number;
  d: string;
  area: string;
  schoolCount: number;
  partBHomeTop3Rate2025: number | null;
}

export interface SchoolNetMapBundle {
  viewBox: string;
  coreViewBox: string;
  width: number;
  height: number;
  nets: NetSvgFeature[];
  detailsByNet: Record<number, SchoolNetDetail>;
}

type BoundaryNetRecord = {
  net: number;
  areaTc: string;
  areaEn: string;
  bbox: [number, number, number, number];
  rings: number[][][];
};

type BoundariesPayload = {
  projection: { hkMinE: number; hkMaxN: number; scale: number };
  nets: BoundaryNetRecord[];
};

type MapSvgPayload = {
  viewBox: string;
  coreViewBox: string;
  width: number;
  height: number;
  projection: { hkMinE: number; hkMaxN: number; scale: number };
  nets: {
    net: number;
    areaTc: string;
    areaEn: string;
    cx: number;
    cy: number;
    d: string;
  }[];
};

type HistoryRow = {
  net: number;
  discretionarySubtotal: number;
  homeNetTop3: number;
  homeNet4to10: number;
  homeNetBeyond10: number;
  centralSubtotal: number;
  totalAllocated: number;
};

type SelectionPrimaryItem = {
  name: string;
  slug: string;
  id: string;
  report: string;
  route?: string;
};

const BOUNDARIES = boundariesData as unknown as BoundariesPayload;
const MAP_SVG = mapSvgData as unknown as MapSvgPayload;

const SELECTION_BY_ID = new Map<string, SelectionPrimaryItem>();
const SELECTION_BY_NAME = new Map<string, SelectionPrimaryItem>();
for (const item of selectionPrimaryData as SelectionPrimaryItem[]) {
  if (item.id) SELECTION_BY_ID.set(item.id, item);
  if (item.name) SELECTION_BY_NAME.set(item.name, item);
}

const HISTORY_2025 = new Map<number, HistoryRow>();
const HISTORY_2024 = new Map<number, HistoryRow>();
const rawByYear = (
  p1HistoryData as unknown as {
    netResultsByYear: Record<string, HistoryRow[]>;
  }
).netResultsByYear;

for (const row of rawByYear["2025"] ?? []) HISTORY_2025.set(row.net, row);
for (const row of rawByYear["2024"] ?? []) HISTORY_2024.set(row.net, row);

export function getRegionForNet(net: number): RegionKey {
  if (net < 30) return "hk";
  if (net < 60) return "kln";
  return "nt";
}

function pointInRing(x: number, y: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0; i < ring.length - 1; i++) {
    const x1 = ring[i][0];
    const y1 = ring[i][1];
    const x2 = ring[i + 1][0];
    const y2 = ring[i + 1][1];
    if ((y1 > y) !== (y2 > y)) {
      const xIntersect = ((x2 - x1) * (y - y1)) / (y2 - y1) + x1;
      if (x < xIntersect) inside = !inside;
    }
  }
  return inside;
}

function pointInRings(x: number, y: number, rings: number[][][]): boolean {
  let inside = false;
  for (const ring of rings) {
    if (pointInRing(x, y, ring)) inside = !inside;
  }
  return inside;
}

/** 依香港 1980 方格網座標 (Easting, Northing) 反查所屬教育局官方小一校網編號。 */
export function lookupNetByHk80(easting: number, northing: number): number[] {
  if (!Number.isFinite(easting) || !Number.isFinite(northing)) return [];
  const hits: number[] = [];
  for (const item of BOUNDARIES.nets) {
    const [minE, minN, maxE, maxN] = item.bbox;
    if (easting < minE || easting > maxE || northing < minN || northing > maxN) {
      continue;
    }
    if (pointInRings(easting, northing, item.rings)) {
      hits.push(item.net);
    }
  }
  return hits;
}

/** 將 HK80 座標換算為 36 校網 SVG 地圖畫布座標 (x, y)。 */
export function hk80ToSvgPoint(
  easting: number,
  northing: number,
): { x: number; y: number } {
  const { hkMinE, hkMaxN, scale } = MAP_SVG.projection;
  return {
    x: Math.round((easting - hkMinE) * scale * 10) / 10,
    y: Math.round((hkMaxN - northing) * scale * 10) / 10,
  };
}

function buildStats(year: number, row?: HistoryRow): NetAllocationStats | null {
  if (!row) return null;
  const homeBase = row.homeNetTop3 + row.homeNet4to10 + row.homeNetBeyond10;
  const rate =
    homeBase > 0 ? Math.round((row.homeNetTop3 / homeBase) * 1000) / 10 : 0;
  return {
    year,
    homeNetTop3: row.homeNetTop3,
    homeNet4to10: row.homeNet4to10,
    homeNetBeyond10: row.homeNetBeyond10,
    centralSubtotal: row.centralSubtotal,
    discretionarySubtotal: row.discretionarySubtotal,
    totalAllocated: row.totalAllocated,
    partBHomeTop3Rate: rate,
  };
}

/** 取得單一校網的已核驗官津小學名冊、歷年派位數據與關聯屋苑（已預先本地化）。 */
export function getNetSummary(
  net: number,
  locale: Locale,
): SchoolNetDetail | null {
  const boundary = BOUNDARIES.nets.find((n) => n.net === net);
  const netEntry = p1NetsData.nets.find((n) => Number(n.net) === net);
  if (!boundary && !netEntry) return null;

  const areaRaw = netEntry?.area || boundary?.areaTc || "";
  const schools: NetSchoolSummary[] = (netEntry?.schools ?? []).map((s) => {
    const matched =
      SELECTION_BY_ID.get(s.no) ?? SELECTION_BY_NAME.get(s.name) ?? null;
    return {
      no: s.no,
      name: L(s.name, locale),
      slug: matched?.slug ?? null,
      reportSlug: matched?.report ? matched.report : null,
      finance: L(s.finance, locale),
      gender: L(s.gender || s.type, locale),
      quota: s.quota ?? 0,
      throughTrain: L(s.through_train || matched?.route || "", locale),
    };
  });

  const totalDiscretionaryQuota = schools.reduce(
    (sum, s) => sum + (s.quota || 0),
    0,
  );

  const matchingEstates: NetEstateRef[] = estates
    .filter((e) => e.nets.includes(String(net)))
    .map((e) => ({
      slug: e.slug,
      name: L(e.name, locale),
      english: e.english,
    }));

  return {
    net,
    region: getRegionForNet(net),
    area: L(areaRaw, locale),
    areaEn: boundary?.areaEn ?? "",
    schoolCount: netEntry?.count ?? schools.length,
    totalDiscretionaryQuota,
    articleSlug: primaryNetArticles[String(net)] ?? null,
    stats2025: buildStats(2025, HISTORY_2025.get(net)),
    stats2024: buildStats(2024, HISTORY_2024.get(net)),
    schools,
    estates: matchingEstates,
  };
}

/** 建立 36 校網互動地圖與完整詳情索引，供 Server Component 直接傳給 Client。 */
export function getAllNetMapData(locale: Locale): SchoolNetMapBundle {
  const detailsByNet: Record<number, SchoolNetDetail> = {};
  const nets: NetSvgFeature[] = [];

  for (const svgItem of MAP_SVG.nets) {
    const detail = getNetSummary(svgItem.net, locale);
    if (detail) {
      detailsByNet[svgItem.net] = detail;
    }
    nets.push({
      net: svgItem.net,
      region: getRegionForNet(svgItem.net),
      cx: svgItem.cx,
      cy: svgItem.cy,
      d: svgItem.d,
      area: detail?.area ?? L(svgItem.areaTc, locale),
      schoolCount: detail?.schoolCount ?? 0,
      partBHomeTop3Rate2025: detail?.stats2025?.partBHomeTop3Rate ?? null,
    });
  }

  return {
    viewBox: MAP_SVG.viewBox,
    coreViewBox: MAP_SVG.coreViewBox,
    width: MAP_SVG.width,
    height: MAP_SVG.height,
    nets,
    detailsByNet,
  };
}

import { NextRequest, NextResponse } from "next/server";
import { estates } from "@/lib/estate-school-nets";
import {
  getNetSummary,
  hk80ToSvgPoint,
  lookupNetByHk80,
  type SchoolNetDetail,
} from "@/lib/school-net-lookup";
import { L, type Locale } from "@/lib/i18n";

type AlsGeo = {
  Easting?: string | number;
  Northing?: string | number;
  Latitude?: string | number;
  Longitude?: string | number;
};

type AlsCandidate = {
  Address?: {
    PremisesAddress?: {
      GeospatialInformation?: AlsGeo | AlsGeo[];
      ChiPremisesAddress?: {
        BuildingName?: string;
        ChiDistrict?: { DcDistrict?: string };
        ChiStreet?: {
          StreetName?: string;
          BuildingNoFrom?: string;
          BuildingNoTo?: string;
        };
        ChiEstate?: { EstateName?: string };
      };
      EngPremisesAddress?: {
        BuildingName?: string;
        EngDistrict?: { DcDistrict?: string };
        EngStreet?: {
          StreetName?: string;
          BuildingNoFrom?: string;
          BuildingNoTo?: string;
        };
        EngEstate?: { EstateName?: string };
      };
    };
  };
};

type AlsApiResult = {
  displayAddress: string;
  displayAddressEn: string;
  district: string;
  easting: number;
  northing: number;
  latitude: number | null;
  longitude: number | null;
  nets: number[];
  svgPoint: { x: number; y: number };
};

export type AddressLookupResponse = {
  query: string;
  alsStatus: "ok" | "empty" | "error";
  alsError?: string;
  alsPrimary: AlsApiResult | null;
  alsCandidates: AlsApiResult[];
  localEstateMatches: {
    slug: string;
    name: string;
    english: string;
    area: string;
    nets: string[];
    summary: string;
    matchedAddresses: {
      street: string;
      numbers: string;
      building: string;
      phase: string;
      net: string | null;
    }[];
  }[];
  primaryNetDetail: SchoolNetDetail | null;
};

function normalizeQueryText(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, "");
}

function formatChiAddress(cand: AlsCandidate): {
  zh: string;
  en: string;
  district: string;
} {
  const prem = cand.Address?.PremisesAddress;
  const chi = prem?.ChiPremisesAddress;
  const eng = prem?.EngPremisesAddress;

  const district = chi?.ChiDistrict?.DcDistrict ?? "";
  const estate = chi?.ChiEstate?.EstateName ?? "";
  const street = chi?.ChiStreet?.StreetName ?? "";
  const noFrom = chi?.ChiStreet?.BuildingNoFrom ?? "";
  const noTo = chi?.ChiStreet?.BuildingNoTo ?? "";
  const bldg = chi?.BuildingName ?? "";
  const noStr = noFrom && noTo && noTo !== noFrom ? `${noFrom}-${noTo}號` : noFrom ? `${noFrom}號` : "";

  const zhParts = [district, street ? `${street}${noStr}` : "", estate, bldg].filter(Boolean);
  const zh = Array.from(new Set(zhParts)).join(" ");

  const enParts = [
    eng?.BuildingName,
    eng?.EngEstate?.EstateName,
    eng?.EngStreet?.BuildingNoFrom
      ? `${eng.EngStreet.BuildingNoFrom}${eng.EngStreet.StreetName ? ` ${eng.EngStreet.StreetName}` : ""}`
      : eng?.EngStreet?.StreetName,
    eng?.EngDistrict?.DcDistrict,
  ].filter(Boolean);

  return {
    zh: zh || enParts.join(", "),
    en: enParts.join(", "),
    district,
  };
}

function parseAlsCandidates(raw: unknown): AlsApiResult[] {
  const suggested =
    (raw as { SuggestedAddress?: AlsCandidate[] })?.SuggestedAddress ?? [];
  const results: AlsApiResult[] = [];
  for (const cand of suggested.slice(0, 3)) {
    const prem = cand.Address?.PremisesAddress;
    const rawGeo = prem?.GeospatialInformation;
    const geo = Array.isArray(rawGeo) ? rawGeo[0] : rawGeo;
    const easting = Number(geo?.Easting);
    const northing = Number(geo?.Northing);
    if (!Number.isFinite(easting) || !Number.isFinite(northing)) continue;
    const lat = Number(geo?.Latitude);
    const lng = Number(geo?.Longitude);
    const nets = lookupNetByHk80(easting, northing);
    const { zh, en, district } = formatChiAddress(cand);
    results.push({
      displayAddress: zh,
      displayAddressEn: en,
      district,
      easting: Math.round(easting * 10) / 10,
      northing: Math.round(northing * 10) / 10,
      latitude: Number.isFinite(lat) ? lat : null,
      longitude: Number.isFinite(lng) ? lng : null,
      nets,
      svgPoint: hk80ToSvgPoint(easting, northing),
    });
  }
  return results;
}

export async function GET(req: NextRequest) {
  const rawQ = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  const localeParam = req.nextUrl.searchParams.get("locale");
  const locale: Locale = localeParam === "sc" ? "sc" : "tc";

  if (!rawQ) {
    return NextResponse.json(
      { error: "Missing query parameter q" },
      { status: 400 },
    );
  }
  if (rawQ.length > 120) {
    return NextResponse.json(
      { error: "Query too long (max 120 characters)" },
      { status: 400 },
    );
  }

  // 1) 本地已核驗屋苑資料庫即時比對（支援繁體、簡體轉碼後比對及英文屋苑/街道名）
  const qNorm = normalizeQueryText(rawQ);
  const qTcNorm = normalizeQueryText(L(rawQ, "tc"));
  const qScNorm = normalizeQueryText(L(rawQ, "sc"));

  const localEstateMatches = estates
    .filter((estate) => {
      const nameTc = normalizeQueryText(estate.name);
      const nameSc = normalizeQueryText(L(estate.name, "sc"));
      const en = normalizeQueryText(estate.english);
      const streetMatch = estate.addresses.some((a) => {
        const stTc = normalizeQueryText(a.street + a.numbers);
        const stSc = normalizeQueryText(L(a.street, "sc") + a.numbers);
        return (
          stTc.includes(qTcNorm) ||
          stSc.includes(qScNorm) ||
          (qTcNorm.length >= 2 && normalizeQueryText(a.street).includes(qTcNorm))
        );
      });
      return (
        nameTc.includes(qTcNorm) ||
        nameSc.includes(qScNorm) ||
        qTcNorm.includes(nameTc) ||
        en.includes(qNorm) ||
        streetMatch
      );
    })
    .slice(0, 5)
    .map((estate) => ({
      slug: estate.slug,
      name: L(estate.name, locale),
      english: estate.english,
      area: L(estate.area, locale),
      nets: estate.nets,
      summary: L(estate.summary, locale),
      matchedAddresses: estate.addresses.slice(0, 4).map((a) => ({
        street: L(a.street, locale),
        numbers: a.numbers,
        building: L(a.building, locale),
        phase: L(a.phase, locale),
        net: a.net,
      })),
    }));

  // 2) 同時查詢香港政府地址解析服務（ALS）取得實測 HK80 座標並反查教育局 36 校網多邊形
  let alsStatus: "ok" | "empty" | "error" = "empty";
  let alsError: string | undefined;
  let alsCandidates: AlsApiResult[] = [];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const alsUrl = `https://www.als.gov.hk/lookup?q=${encodeURIComponent(rawQ)}&n=3`;
    const res = await fetch(alsUrl, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);
    if (!res.ok) {
      alsStatus = "error";
      alsError = `ALS HTTP ${res.status}`;
    } else {
      const json = await res.json();
      alsCandidates = parseAlsCandidates(json);
      alsStatus = alsCandidates.length > 0 ? "ok" : "empty";
    }
  } catch (err) {
    alsStatus = "error";
    alsError =
      err instanceof Error && err.name === "AbortError"
        ? "ALS timeout"
        : "ALS lookup failed";
  }

  const alsPrimary = alsCandidates[0] ?? null;
  const primaryNetNum =
    alsPrimary?.nets[0] ??
    (localEstateMatches[0]?.nets[0]
      ? Number(localEstateMatches[0].nets[0])
      : null);

  const primaryNetDetail =
    primaryNetNum && Number.isFinite(primaryNetNum)
      ? getNetSummary(primaryNetNum, locale)
      : null;

  const payload: AddressLookupResponse = {
    query: rawQ,
    alsStatus,
    ...(alsError ? { alsError } : {}),
    alsPrimary: alsPrimary
      ? {
          ...alsPrimary,
          displayAddress: L(alsPrimary.displayAddress, locale),
          district: L(alsPrimary.district, locale),
        }
      : null,
    alsCandidates: alsCandidates.map((c) => ({
      ...c,
      displayAddress: L(c.displayAddress, locale),
      district: L(c.district, locale),
    })),
    localEstateMatches,
    primaryNetDetail,
  };

  return NextResponse.json(payload);
}

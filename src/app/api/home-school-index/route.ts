import { DIRECTORY_SCHOOLS } from "@/lib/school-directory-pilot";
import type { SchoolStage } from "@/lib/school-directory-pilot";
import type { HomeSchool } from "@/lib/home-school-search";
import { L } from "@/lib/i18n";
import meta from "@/content/report-meta.json";

export const dynamic = "force-static";

const reportAliases: Record<string, string[]> = {
  lsps: ["LSPS"], dgjs: ["DGJS", "女拔小"], dbs: ["DBSPD", "男拔附小"],
  "dbs-secondary": ["DBS", "男拔"], "dgs-secondary": ["DGS", "女拔"],
  "spcc-secondary": ["SPCC"], spccps: ["SPCCPS", "聖保羅男女附小", "圣保罗男女附小"],
  "la-salle-secondary": ["LSC"], sls: ["聖類斯小學", "圣类斯小学"],
};

export function GET() {
  const reportInfo = new Map<string, { stage: SchoolStage; title: string }>();
  const reports = { kindergarten: meta.KG_REPORTS, primary: meta.PS_REPORTS, secondary: meta.SS_REPORTS };
  for (const [stage, rows] of Object.entries(reports)) {
    for (const row of rows) reportInfo.set(row.c, { stage: stage as SchoolStage, title: row.n });
  }
  const linked = new Set<string>();
  const rows: HomeSchool[] = DIRECTORY_SCHOOLS.map(school => {
    const report = [school.reportSlug, ...(school.relatedReportSlugs || [])].find(slug => slug && reportInfo.get(slug)?.stage === school.stage);
    if (report) linked.add(report);
    const title = report && reportInfo.get(report)?.title;
    const aliases = new Set(report ? reportAliases[report] : []);
    // The registered whole-school name can omit the primary/secondary division.
    if (title && L(title, "sc") !== L(school.name, "sc")) {
      aliases.add(L(title, "tc"));
      aliases.add(L(title, "sc"));
    }
    const district = (school.districts?.length ? school.districts : [school.district]).join("、");
    return {
      stage: school.stage, name: school.name, simpleName: L(school.name, "sc"),
      english: school.nameEn, district, simpleDistrict: L(district, "sc"),
      address: school.stage === "kindergarten" ? school.address : undefined,
      net: school.stage === "primary" ? school.schoolNet?.match(/\b\d{2}\b/)?.[0] : undefined,
      gender: school.gender || undefined, aliases: aliases.size ? Array.from(aliases) : undefined,
      profile: school.slug, report,
    };
  });
  for (const [stage, group] of Object.entries(reports)) {
    for (const row of group) {
      // Some group, campus or programme reports have no single directory profile.
      if (linked.has(row.c)) continue;
      rows.push({ stage: stage as SchoolStage, name: L(row.n, "tc"), simpleName: L(row.n, "sc"),
        english: "", district: row.d || "", simpleDistrict: L(row.d || "", "sc"), aliases: reportAliases[row.c], report: row.c });
    }
  }
  return Response.json(rows);
}

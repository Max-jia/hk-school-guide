import reportMeta from "@/content/report-meta.json";
import schoolReportIds from "@/content/generated/school-report-ids.json";

type Stage = "primary" | "kindergarten";
type ReportRow = { c: string; n: string; t: string };
type SchoolIdentity = { school_no?: string | number | null; name_zh?: string | null; name_display?: string | null };
const stageReports = { primary: reportMeta.PS_REPORTS, kindergarten: reportMeta.KG_REPORTS };
const bySlug = new Map([...reportMeta.PS_REPORTS, ...reportMeta.KG_REPORTS, ...reportMeta.SS_REPORTS].map(row => [row.c, row]));
const ids: Record<Stage, Record<string, string[]>> = schoolReportIds;

// These reports explicitly describe multiple campuses or the whole organisation.
// A group grade is not an individual campus grade.
const groupOverviews = new Set(["victoria", "esf-kindergartens", "tutor", "ycis", "st-hilarys-kg", "llc-sau-tak", "pui-kiu-international-kindergarten"]);
export function reportGradeScope(slug: string): "school" | "group" | "archive" {
  const tier = bySlug.get(slug)?.t;
  if (tier === "archive") return "archive";
  return tier === "brand" || groupOverviews.has(slug) ? "group" : "school";
}

export function schoolReportForRecord(school: SchoolIdentity, stage: Stage) {
  const candidates = ids[stage][String(school.school_no ?? "").slice(0, 6)] ?? [];
  const scoped = candidates.find(slug => reportGradeScope(slug) === "school");
  if (scoped || candidates.length) return bySlug.get(scoped || candidates[0]);
  // Legacy rows may have no catalogue association. Use an exact name in the same stage.
  return stageReports[stage].find(row => row.n === school.name_zh || row.n === school.name_display);
}

export function publicSchoolGrade(report?: Pick<ReportRow, "c" | "t">) {
  if (!report) return "暂无评级";
  const scope = reportGradeScope(report.c);
  if (scope === "group") return "品牌总览";
  if (scope === "archive") return "历史档案";
  return ["S", "A+", "A", "B"].includes(report.t) ? report.t : "暂无评级";
}

export function schoolTierForRanking(school: SchoolIdentity, stage: Stage) {
  const report = schoolReportForRecord(school, stage);
  const grade = publicSchoolGrade(report);
  return grade === report?.t && grade !== "暂无评级" ? grade : undefined;
}

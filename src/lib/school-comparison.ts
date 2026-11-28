import schools from "@/content/schools.json";
import kindergartens from "@/content/kindergartens.json";
import reports from "@/content/report-meta.json";
import { L } from "./i18n";
import { reportGradeScope, schoolReportForRecord } from "./public-school-report";
import type { ShortlistEntry } from "./shortlist";

import type { ComparisonStage } from "./comparison-link";
type Fields = "name_display" | "name_en" | "district_zh" | "fees" | "teaching_language" | "feeder_primary" | "through_train" | "kg_type" | "finance_type" | "school_net" | "gender" | "religion_zh" | "class_teacher_ratio" | "teacher_ratio" | "school_bus";
export type ComparisonSchool = Partial<Record<Fields, string | null>> & {
  fee_year?: number | null;
  has_pn?: boolean | null;
  sessions?: string[];
  name_zh: string;
  id: string;
  stage: ComparisonStage;
  report?: (typeof reports.PS_REPORTS)[number] | (typeof reports.KG_REPORTS)[number];
};

function indexStage(stage: ComparisonStage) {
  const records = stage === "primary" ? schools : kindergartens;
  const catalogue = stage === "primary" ? reports.PS_REPORTS : reports.KG_REPORTS;
  const options: ComparisonSchool[] = records.map(row => ({
    ...row, stage, id: String(row.school_no), report: schoolReportForRecord(row, stage),
  }));
  const byReport = new Map<string, ComparisonSchool[]>();
  for (const item of options) {
    if (item.report) {
      const list = byReport.get(item.report.c) || [];
      list.push(item);
      byReport.set(item.report.c, list);
    }
  }
  const byId = new Map(options.map(item => [item.id, item]));
  for (const report of catalogue) {
    const id = "report:" + report.c;
    const matches = byReport.get(report.c);
    if (matches?.length === 1 && reportGradeScope(report.c) === "school") {
      byId.set(id, matches[0]);
    } else {
      // A cross-campus report has its own row. Never borrow a single campus's fees or language.
      const item = { name_zh: report.n, id, stage, report };
      byId.set(id, item);
      options.push(item);
    }
  }
  return { options, byId };
}

export const comparisonIndex = {
  primary: indexStage("primary"),
  kindergarten: indexStage("kindergarten"),
};

function normalizeName(name: string) {
  return L(name, "sc").normalize("NFKC").toLowerCase().replace(/\s+/g, "");
}

export function comparisonIdForEntry(entry: ShortlistEntry): string | undefined {
  if (entry.kind === "secondary") return undefined;
  const { options, byId } = comparisonIndex[entry.kind];
  const slug = entry.href?.match(/^\/(?:cn\/)?reports\/([^/?#]+)/)?.[1];
  if (slug && byId.has("report:" + slug)) return byId.get("report:" + slug)?.id;
  const schoolNumber = entry.href?.match(/-(\d{6})\/?$/)?.[1];
  const pool = schoolNumber ? options.filter(x => x.id.startsWith(schoolNumber)) : options;
  if (schoolNumber && pool.length === 1) return pool[0].id;
  const [name, district] = entry.name.split(/\s+·\s+/);
  const key = normalizeName(name);
  const exact = pool.filter(x => (!district || normalizeName(x.district_zh || "") === normalizeName(district)) && [x.name_display, x.name_zh, x.name_en].some(n => n && normalizeName(n) === key));
  return exact.length === 1 ? exact[0].id : undefined;
}

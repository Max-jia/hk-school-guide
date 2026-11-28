import SchoolComparisonPage from "@/components/SchoolComparisonPage";
import { comparisonReportFacts } from "@/lib/report-html";
import { loadReport } from "@/lib/reports";
import { type Locale } from "@/lib/locale";
import reportMeta from "@/content/report-meta.json";

export default function ComparePage({ locale = "tc" }: { locale?: Locale }) {
  const facts = Object.fromEntries([...reportMeta.PS_REPORTS, ...reportMeta.KG_REPORTS].flatMap(({ c }) => {
    const report = loadReport(c);
    return report ? [[c, comparisonReportFacts(report.body)]] : [];
  }));
  return <SchoolComparisonPage locale={locale} facts={facts} />;
}

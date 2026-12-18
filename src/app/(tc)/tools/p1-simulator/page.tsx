import ToolGuide from "@/components/ToolGuide";
import type { Metadata } from "next";
import P1Simulator from "@/components/P1Simulator";
import { L, languageAlternates, type Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: L("小一志愿结构模拟器：填表前推演，拿一页风控体检报告 | 港学荟", "tc"),
  description:
    L("把志愿表（甲部＋乙部）填进模拟器，查看完整结构体检：风险等级、逐项检查、修改建议、叩门预案，可保存为 PDF。不预测录取概率。", "tc"),
  alternates: { canonical: "/tools/p1-simulator", languages: languageAlternates("/tools/p1-simulator") },
  openGraph: {
    type: "website",
    siteName: L("港学荟", "tc"),
    title: L("小一志愿结构模拟器 · 填表前推演", "tc"),
    description: L("30 个志愿怎么排、有没有保底、有没有填了也后悔的空洞——一页报告说清楚。", "tc"),
    url: "/tools/p1-simulator",
    images: [{ url: "/og-home.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/og-home.png"] },
};

export default function Page({ locale = "tc" }: { locale?: Locale }) {
  return <P1Simulator guide={<ToolGuide slug="p1-simulator" locale={locale} />} locale={locale} />;
}

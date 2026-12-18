import ToolGuide from "@/components/ToolGuide";
import type { Metadata } from "next";
import { primaryNetArticles } from "@/lib/blog-clusters";
import P1SchoolNet from "@/components/P1SchoolNet";
import { L, languageAlternates, type Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: L("小一校网数据库：36 个校网 × 官立资助小学名单 | 港学荟", "tc"),
  description:
    L("2027/28 学年小一学校网小学名册：36 个校网、433 所官立及资助小学，含学校编号、类别、宗教、自行分配学额与地址。数据来自教育局官方名册（2026年8月编制）。", "tc"),
  alternates: { canonical: "/tools/p1-school-net", languages: languageAlternates("/tools/p1-school-net") },
  openGraph: {
    type: "website",
    siteName: L("港学荟", "tc"),
    title: L("小一校网数据库：36 个校网 × 官立资助小学名单", "tc"),
    description: L("输入校网即可查看网内全部参加派位小学，数据来自教育局 2027/28 官方名册。", "tc"),
    url: "/tools/p1-school-net",
    images: [{ url: "/og-home.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/og-home.png"] },
};

export default function Page({ locale = "tc" }: { locale?: Locale }) {
  return <P1SchoolNet guide={<ToolGuide slug="p1-school-net" locale={locale} />} locale={locale} articles={primaryNetArticles} />;
}

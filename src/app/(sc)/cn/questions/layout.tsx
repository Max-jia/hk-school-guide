import type { Metadata } from "next";
import { L, languageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: L("香港小学及幼稚园面试题库", "sc"),
  description: L(
    "按学校和办学类别查阅历年面见经验、小一叩门及招生资料，了解每项安排的申请阶段与来源。",
    "sc"
  ),
  alternates: { canonical: "/cn/questions", languages: languageAlternates("/questions") },
};

export default function QuestionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "香港小学及幼稚园面试题库",
  description: "按学校和办学类别查阅历年面见经验、小一叩门及招生资料，了解每项安排的申请阶段与来源。",
  path: "/questions",
  locale: "tc",
});

export default function QuestionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

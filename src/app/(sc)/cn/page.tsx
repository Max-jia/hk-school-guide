import type { Metadata } from "next";
import TcHome from "@/app/(tc)/page";
import { languageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: {
    canonical: "/cn",
    languages: {
      ...languageAlternates("/"),
      en: "/en",
    },
  },
};

// 简体版首页:复用主版本组件,locale 驱动繁简转换。
export default function Page() {
  return <TcHome locale="sc" />;
}

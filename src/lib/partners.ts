import { SITE_URL } from "@/lib/seo";
import type { Locale } from "@/lib/locale";

export type PartnerCategory =
  | "education_finance"
  | "tutoring"
  | "relocation"
  | "study_abroad";

export type PartnerConfig = {
  id: string;
  name: string;
  category: PartnerCategory;
  categoryLabel: string;
  status: "active" | "inquiry";
  targetUrl?: string;
  disclosureLabel: string;
  summary: string;
  recommendedPages: string;
};

/**
 * 商业合作外链严格白名单。
 * 仅当 status === "active" 且 targetUrl 满足 https:// 协议校验时才会对外跳转；
 * 未签约席位一律安全回落至站内 /partners 洽谈入口，杜绝开放重定向与虚构链接。
 */
export const PARTNER_CATALOG: PartnerConfig[] = [
  {
    id: "hk-education-savings",
    name: "教育儲蓄與跨境家庭保障方案位",
    category: "education_finance",
    categoryLabel: "教育金融／保障",
    status: "inquiry",
    disclosureLabel: "贊助合作",
    summary:
      "面向正試算 K1–S6 15 年學費總帳的高淨值家庭，提供合規香港持牌教育儲蓄、跨境繳費或醫療保障諮詢入口。",
    recommendedPages: "52 所國際學校學費對比器、15 年升學學費總帳計算機、93 所直私小學學費專題",
  },
  {
    id: "hk-interview-tutoring",
    name: "幼小中面試與英文補強試聽位",
    category: "tutoring",
    categoryLabel: "補習／面試準備",
    status: "inquiry",
    disclosureLabel: "贊助合作",
    summary:
      "面向報考直私幼稚園、小學及中一自行分配面試的家長，提供透明收費、非保錄承諾的一對一英文／面試評估試聽。",
    recommendedPages: "130+ 面試攻略文章、面試題庫、2027 中一配對器",
  },
  {
    id: "hk-school-net-relocation",
    name: "名校網租買房與高才安家服務位",
    category: "relocation",
    categoryLabel: "安家／租房校網",
    status: "inquiry",
    disclosureLabel: "贊助合作",
    summary:
      "面向透過高才／優才計劃來港或為小一派位提前布局 11/12/34/41 等校網的家庭，展示持牌地產及安家諮詢服務。",
    recommendedPages: "300 屋苑校網詳情頁、小一校網地圖、內地家庭來港指南",
  },
  {
    id: "hk-overseas-admissions",
    name: "DSE／IB 海外升學與寄宿規劃位",
    category: "study_abroad",
    categoryLabel: "海外升學／寄宿",
    status: "inquiry",
    disclosureLabel: "贊助合作",
    summary:
      "面向對比本地 DSE、IB 及英澳美大學／寄宿路線的中學家庭，提供合資格升學機構一對一路徑規劃。",
    recommendedPages: "英文國際學校指南（/en/guides/international-schools-hong-kong）、439 校中學 DSE 透明度專題、英文數據中心（/en）",
  },
];

const PARTNER_MAP = new Map<string, PartnerConfig>(
  PARTNER_CATALOG.map((item) => [item.id, item]),
);

export function getPartnerById(id: string): PartnerConfig | undefined {
  return PARTNER_MAP.get(id);
}

export function resolvePartnerDestination(
  partner: PartnerConfig,
  locale: Locale = "tc",
): string {
  if (partner.status === "active" && partner.targetUrl) {
    try {
      const parsed = new URL(partner.targetUrl);
      if (parsed.protocol === "https:") {
        return parsed.toString();
      }
    } catch {
      // 无效 URL 一律安全回落到站内招商页
    }
  }
  const prefix = locale === "sc" ? "/cn" : "";
  return `${SITE_URL}${prefix}/partners?slot=${encodeURIComponent(partner.id)}#inquiry`;
}

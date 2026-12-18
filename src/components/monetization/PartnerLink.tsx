"use client";

import type { ReactNode } from "react";
import { trackMonetizationEvent } from "@/lib/analytics";
import type { Locale } from "@/lib/locale";
import type { PartnerCategory } from "@/lib/partners";

/**
 * 统一商业外链组件：
 * - 经 /go/[partner] 白名单路由跳转，强制附带 rel="sponsored noopener noreferrer"
 * - 点击时向 GA4 上报 affiliate_click（含 partner_id、category、placement、page_type）
 */
export default function PartnerLink({
  partnerId,
  category,
  placement,
  pageType,
  locale = "tc",
  className,
  children,
}: {
  partnerId: string;
  category: PartnerCategory;
  placement: string;
  pageType: string;
  locale?: Locale;
  className?: string;
  children: ReactNode;
}) {
  const href = `/go/${encodeURIComponent(partnerId)}?locale=${locale}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className={className}
      onClick={() =>
        trackMonetizationEvent("affiliate_click", {
          partner_id: partnerId,
          category,
          placement,
          page_type: pageType,
          locale,
        })
      }
    >
      {children}
    </a>
  );
}

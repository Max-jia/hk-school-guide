"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { isProductionAnalyticsEnvironment } from "@/lib/analytics";
import type { Locale } from "@/lib/locale";

export type AdPlacement =
  | "blog_mid"
  | "blog_after_article"
  | "tool_after_result"
  | "estate_mid"
  | "report_mid"
  | "school_detail_mid"
  | "directory_mid";

const ADSENSE_CLIENT_ID = "ca-pub-7649257223930816";

// Next.js 仅内联静态字面量的 NEXT_PUBLIC_* 读取，不能用动态拼接键名。
const AD_SLOTS: Record<AdPlacement, string | undefined> = {
  blog_mid: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BLOG_MID,
  blog_after_article: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BLOG_AFTER_ARTICLE,
  tool_after_result: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOL_AFTER_RESULT,
  estate_mid: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ESTATE_MID,
  report_mid: process.env.NEXT_PUBLIC_ADSENSE_SLOT_REPORT_MID,
  school_detail_mid: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SCHOOL_DETAIL_MID,
  directory_mid: process.env.NEXT_PUBLIC_ADSENSE_SLOT_DIRECTORY_MID,
};

const DISALLOWED_PREFIXES = [
  "/privacy",
  "/terms",
  "/contact",
  "/about",
  "/partners",
  "/unlock",
  "/redeem",
  "/cn/privacy",
  "/cn/terms",
  "/cn/contact",
  "/cn/about",
  "/cn/partners",
  "/cn/unlock",
  "/cn/redeem",
];

function isDisallowedPath(pathname: string | null): boolean {
  if (!pathname) return true;
  return DISALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * CLS-Safe AdSense 展示广告位：
 * - 未配置对应 Slot ID、处于禁用开关、非正式域名或命中合规禁投页时直接返回 null（零白块、零布局抖动）。
 */
export default function AdSlot({
  placement,
  locale = "tc",
}: {
  placement: AdPlacement;
  locale?: Locale | "en";
}) {
  const pathname = usePathname();
  const [canRender, setCanRender] = useState(false);
  const pushedRef = useRef(false);
  const slotId = AD_SLOTS[placement]?.trim();
  const disabled = process.env.NEXT_PUBLIC_ADSENSE_DISABLED === "1";
  const disallowed = isDisallowedPath(pathname);

  useEffect(() => {
    if (disabled || !slotId || disallowed) return;
    if (!isProductionAnalyticsEnvironment(window.location.hostname)) return;
    setCanRender(true);
  }, [disabled, slotId, disallowed]);

  useEffect(() => {
    if (!canRender || pushedRef.current) return;
    pushedRef.current = true;
    try {
      const win = window as Window & { adsbygoogle?: unknown[] };
      (win.adsbygoogle = win.adsbygoogle || []).push({});
    } catch {
      // 忽略广告拦截器或第三方脚本加载失败抛出的异常，防止影响正文交互。
    }
  }, [canRender]);

  if (!canRender || !slotId) {
    return null;
  }

  const label =
    locale === "en" ? "Advertisement" : locale === "sc" ? "广告" : "廣告";

  return (
    <aside
      aria-label={label}
      data-ad-placement={placement}
      className="my-8 rounded-xl border border-[var(--p-gray-200)] bg-[var(--p-card)]/40 p-3 text-center"
    >
      <p className="m-0 mb-2 font-mono text-[11px] tracking-[0.14em] text-[var(--p-secondary)]">
        {label}
      </p>
      <div className="min-h-[120px] w-full overflow-hidden sm:min-h-[250px]">
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}

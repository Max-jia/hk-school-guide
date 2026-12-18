"use client";

import type { ReactNode } from "react";
import { trackMonetizationEvent } from "@/lib/analytics";
import type { Locale } from "@/lib/locale";

export default function SponsorInquiryLink({
  href,
  locale = "tc",
  placement,
  className,
  children,
}: {
  href: string;
  locale?: Locale;
  placement: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={className}
      onClick={() =>
        trackMonetizationEvent("sponsor_inquiry_click", {
          placement,
          locale,
        })
      }
    >
      {children}
    </a>
  );
}

export type OgImageLocale = "tc" | "sc" | "en";

function clip(value: string | undefined | null, maxLen: number): string {
  const clean = String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return "";
  return clean.length > maxLen ? `${clean.slice(0, maxLen - 1)}…` : clean;
}

/**
 * Build a crawlable dynamic Open Graph image URL served by `/og` (`src/app/og/route.tsx`).
 * Placed under `/og` instead of `/api/og` because `/api/` is disallowed in `robots.ts`.
 */
export function buildOgImageUrl({
  title,
  badge,
  sub,
  meta,
  locale = "tc",
}: {
  title: string;
  badge?: string;
  sub?: string;
  meta?: string;
  locale?: OgImageLocale;
}): string {
  const params = new URLSearchParams();
  const safeTitle = clip(title, 64) || "港學薈 · hkschool.guide";
  params.set("title", safeTitle);
  params.set("locale", locale);
  const safeBadge = clip(badge, 36);
  if (safeBadge) params.set("badge", safeBadge);
  const safeSub = clip(sub, 96);
  if (safeSub) params.set("sub", safeSub);
  const safeMeta = clip(meta, 56);
  if (safeMeta) params.set("meta", safeMeta);
  return `/og?${params.toString()}`;
}

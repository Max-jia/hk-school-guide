import { NextResponse } from "next/server";
import { LOCALES, type Locale } from "@/lib/locale";
import { getS1MatcherSchools } from "@/lib/s1-matcher-data";
import { getPrimaryToSecondaryPathways } from "@/lib/p2s-pathways";
import { getEducationCostBundle } from "@/lib/education-cost-data";

export const dynamic = "force-static";

const TOOLS = ["s1-matcher", "p2s-pathways", "education-cost"] as const;
type ToolKey = (typeof TOOLS)[number];

export function generateStaticParams() {
  return TOOLS.flatMap((tool) => LOCALES.map((locale) => ({ tool, locale })));
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ tool: string; locale: string }> },
) {
  const { tool, locale } = await params;
  if (!TOOLS.includes(tool as ToolKey) || !LOCALES.includes(locale as Locale)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const loc = locale as Locale;
  let payload: unknown;
  if (tool === "s1-matcher") {
    payload = getS1MatcherSchools(loc);
  } else if (tool === "p2s-pathways") {
    payload = getPrimaryToSecondaryPathways(loc).items;
  } else {
    payload = getEducationCostBundle(loc);
  }

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}

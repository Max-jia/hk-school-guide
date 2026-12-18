import { NextResponse } from "next/server";
import { SITEMAP_SECTIONS, type SitemapSection, renderSitemapSectionXml } from "@/lib/sitemaps";

export const dynamic = "force-static";

export function generateStaticParams() {
  return SITEMAP_SECTIONS.map((section) => ({ section: `${section}.xml` }));
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ section: string }> },
) {
  const { section } = await params;
  const name = section.replace(/\.xml$/, "") as SitemapSection;
  if (!section.endsWith(".xml") || !SITEMAP_SECTIONS.includes(name)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return new Response(renderSitemapSectionXml(name), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}

import type { MetadataRoute } from "next";

const AI_AND_SEARCH_CRAWLERS = [
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/tool-data/"],
        disallow: ["/api/", "/go/"],
      },
      ...AI_AND_SEARCH_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: ["/", "/api/tool-data/"],
        disallow: ["/api/", "/go/"],
      })),
    ],
    sitemap: "https://hkschool.guide/sitemap.xml",
  };
}

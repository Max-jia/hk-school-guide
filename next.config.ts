import type { NextConfig } from "next";
import fs from "fs";
import path from "path";

// 旧静态站页面 → 新站路径的 301 映射，避免 Google 同时收录新旧两套 URL
const blogSlugs = (
  JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "src/content/blog-meta.json"), "utf8")
  ) as { slug: string }[]
).map((m) => m.slug);

const reportSlugs = fs
  .readdirSync(path.join(process.cwd(), "src/content/reports"))
  .filter((f) => f.endsWith(".json"))
  .filter((f) => f !== "skhyl.json")
  .map((f) => f.replace(/\.json$/, ""));

// skhyl 是 skhyl2 的旧版重复报告，统一合并到 skhyl2
const skhylRedirects = [
  { source: "/reports/skhyl", destination: "/reports/skhyl2", permanent: true },
  { source: "/reports/skhyl/", destination: "/reports/skhyl2", permanent: true },
  { source: "/report-skhyl.html", destination: "/reports/skhyl2", permanent: true },
  { source: "/report-skhyl-tc.html", destination: "/reports/skhyl2", permanent: true },
];

// Older releases linked schools on the P1 map without the /primary/ segment.
// Match only schools in the map by EDB ID and net. Group literal alternatives
// to avoid adding two platform routing rules per school.
function schoolNetMapRedirects() {
  const read = (name: string) =>
    JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/content", name), "utf8"));
  const { nets } = read("p1-nets.json") as {
    nets: { net: string; schools: { no: string }[] }[];
  };
  const schools = read("selection-primary.json") as { id: string; net: string; slug: string }[];
  const byId = new Map(schools.map((school) => [school.id, school]));
  const groups: string[] = [];
  for (const { net, schools: entries } of nets) {
    for (const { no } of entries) {
      const school = byId.get(no);
      if (!school || school.net !== net) continue;
      const { slug } = school;
      if (!/^[a-z0-9-]+$/.test(slug) || ["kindergarten", "primary", "secondary"].includes(slug)) {
        throw new Error(`Invalid school map slug for ${no}`);
      }
      const last = groups.length - 1;
      if (last < 0 || groups[last].length + slug.length >= 900) groups.push(slug);
      else groups[last] += "|" + slug;
    }
  }
  return groups.flatMap((pattern) =>
    ["", "/cn"].map((prefix) => ({
      source: `${prefix}/schools/:slug(${pattern})`,
      destination: `${prefix}/schools/primary/:slug`,
      permanent: true,
    }))
  );
}

const legacyRedirects = [
  ...schoolNetMapRedirects(),
  ...["", "/cn"].flatMap(prefix =>
    ["primary-net-40-analysis", "primary-net-40-analysis.html", "primary-net-40-analysis-tc.html"].map(old => ({
      source: `${prefix}/blog/${old}`, destination: `${prefix}/blog/net40-ranking`, statusCode: 301,
    }))
  ),
  // The registered-school slug was replaced by the reviewed profile; preserve indexed URLs.
  ...[
    ["primary/puikei", "primary/stewards-pooi-kei-primary-school"],
    ["primary/mosllps", "primary/ma-on-shan-ling-liang-primary-school"],
    ["secondary/po-leung-kuk-lo-kit-sing-1983-college-190489", "secondary/po-leung-kuk-lo-kit-sing-1983-college"],
    ["secondary/dbs-secondary", "secondary/diocesan-boys-school"],
    ["secondary/spcc-secondary", "secondary/st-pauls-co-educational-college"],
    ["kindergarten/the-salvation-army-centaline-charity-fund-kindergarten-576743", "kindergarten/salvation-army-centaline-charity-fund-kindergarten-576743"],
    ["kindergarten/cckg", "kindergarten/christ-church-kindergarten"],
    ["kindergarten/stcat", "kindergarten/st-catherines-international-kindergarten"],
  ].flatMap(([oldPath, newPath]) => ["", "/cn"].map((locale) => ({
    source: `${locale}/schools/${oldPath}`, destination: `${locale}/schools/${newPath}`, permanent: true,
  }))),
  { source: "/index.html", destination: "/", permanent: true },
  { source: "/index-tc.html", destination: "/", permanent: true },
  { source: "/reports.html", destination: "/reports", permanent: true },
  { source: "/explore.html", destination: "/tools", permanent: true },
  { source: "/new-arrivals", destination: "/cn/new-arrivals", permanent: true },
  { source: "/new-arrivals/:slug", destination: "/cn/new-arrivals/:slug", permanent: true },
  { source: "/primary.html", destination: "/tools", permanent: true },
  { source: "/kindergarten.html", destination: "/tools", permanent: true },
  { source: "/interview-questions.html", destination: "/questions", permanent: true },
  { source: "/data-sources.html", destination: "/reports", permanent: true },
  { source: "/blog/index.html", destination: "/blog", permanent: true },
  { source: "/blog/index-tc.html", destination: "/blog", permanent: true },
  ...blogSlugs.flatMap((slug) => [
    { source: `/blog/${slug}.html`, destination: `/blog/${slug}`, permanent: true },
    { source: `/blog/${slug}-tc.html`, destination: `/blog/${slug}`, permanent: true },
  ]),
  ...reportSlugs.flatMap((slug) => [
    { source: `/report-${slug}.html`, destination: `/reports/${slug}`, permanent: true },
    { source: `/report-${slug}-tc.html`, destination: `/reports/${slug}`, permanent: true },
  ]),
];

const nextConfig: NextConfig = {
  serverExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
  // Let local development pages use either hostname; otherwise Next dev assets
  // are rejected as cross-origin when opened via 127.0.0.1.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  async headers() {
    const isDev = process.env.NODE_ENV !== "production";
    const scriptSrc = [
      "'self'",
      "'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'"] : []),
      "https://www.googletagmanager.com",
      "https://www.google-analytics.com",
      "https://pagead2.googlesyndication.com",
      "https://googleads.g.doubleclick.net",
      "https://tpc.googlesyndication.com",
      "https://ep1.adtrafficquality.google",
      "https://ep2.adtrafficquality.google",
      "https://fundingchoicesmessages.google.com",
      "https://www.google.com",
    ].join(" ");
    const connectSrc = [
      "'self'",
      "https://www.google-analytics.com",
      "https://*.google-analytics.com",
      "https://analytics.google.com",
      "https://*.analytics.google.com",
      "https://www.googletagmanager.com",
      "https://www.google.com",
      "https://pagead2.googlesyndication.com",
      "https://googleads.g.doubleclick.net",
      "https://ep1.adtrafficquality.google",
      "https://ep2.adtrafficquality.google",
      "https://fundingchoicesmessages.google.com",
      "https://csi.gstatic.com",
      "https://*.g.doubleclick.net",
      "https://*.googlesyndication.com",
    ].join(" ");
    const frameSrc = [
      "'self'",
      "https://googleads.g.doubleclick.net",
      "https://tpc.googlesyndication.com",
      "https://ep1.adtrafficquality.google",
      "https://ep2.adtrafficquality.google",
      "https://www.google.com",
      "https://fundingchoicesmessages.google.com",
      "https://*.googlesyndication.com",
      "https://*.doubleclick.net",
    ].join(" ");
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      {
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'",
          `script-src ${scriptSrc}`,
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "img-src 'self' data: https:",
          "font-src 'self' data: https://fonts.gstatic.com",
          `connect-src ${connectSrc}`,
          `frame-src ${frameSrc}`,
          "frame-ancestors 'self'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join("; "),
      },
    ];
    return [
      { source: "/(.*)", headers: securityHeaders },
      // Cached search indexes include past admission notices. Keep the articles indexable.
      {
        source: "/blog-data/:file",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
      { source: "/directory-data/:file", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
  async redirects() {
    return [...skhylRedirects, ...legacyRedirects];
  },
  async rewrites() {
    const key = process.env.INDEXNOW_KEY;
    if (!key) return [];
    if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) {
      throw new Error("Invalid INDEXNOW_KEY");
    }
    return [{ source: `/${key}.txt`, destination: `/indexnow-verification/${key}.txt` }];
  },
  // 这两个 API 在运行时用 fs 读 src/content/ 下的数据文件。
  // Next 的产物追踪（@vercel/nft）对动态拼接的路径不保证能追到，
  // 不显式 include 的话，线上 serverless 函数里会缺文件、接口 500。
  outputFileTracingIncludes: {
    "/api/report-content": ["./src/content/reports/**"],
    "/api/reports/*/pdf": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./src/content/reports/**",
    ],
    "/api/schools": [
      "./src/content/schools.json",
      "./src/content/kindergartens.json",
      "./src/content/report-meta.json",
    ],
  },
};

export default nextConfig;

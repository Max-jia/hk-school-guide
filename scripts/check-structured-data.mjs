import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

// 1. Structured-data helper checks: Dataset JSON-LD builder + optional Organization.sameAs
const sdSource = read("src/lib/structured-data.ts");
assert.ok(sdSource.includes("export function datasetJsonLd("), "Missing datasetJsonLd export");
assert.ok(sdSource.includes("NEXT_PUBLIC_ORG_SAME_AS"), "Missing NEXT_PUBLIC_ORG_SAME_AS env hook");
assert.ok(sdSource.includes("orgSameAsUrls"), "Missing orgSameAsUrls helper");

// 2. ToolGuide renders WebApplication + ParentFaq (FAQPage)
const toolGuideSource = read("src/components/ToolGuide.tsx");
assert.ok(toolGuideSource.includes('"@type": "WebApplication"'), "ToolGuide must emit WebApplication");
assert.ok(toolGuideSource.includes("<ParentFaq"), "ToolGuide must delegate FAQPage to ParentFaq");

// 3. All 11 tool routes (index + 10 dedicated tools) must emit WebApplication + FAQPage
const toolChecks = [
  { route: "/tools", file: "src/app/(tc)/tools/page.tsx", viaToolGuide: "school-match" },
  { route: "/tools/p1-self-check", file: "src/app/(tc)/tools/p1-self-check/page.tsx", viaToolGuide: "p1-self-check" },
  { route: "/tools/p1-school-net", file: "src/app/(tc)/tools/p1-school-net/page.tsx", viaToolGuide: "p1-school-net" },
  { route: "/tools/p1-discretionary", file: "src/app/(tc)/tools/p1-discretionary/page.tsx", viaToolGuide: "p1-discretionary" },
  { route: "/tools/p1-simulator", file: "src/app/(tc)/tools/p1-simulator/page.tsx", viaToolGuide: "p1-simulator" },
  { route: "/tools/kg-subsidy-calculator", file: "src/components/KindergartenSubsidyPage.tsx", viaToolGuide: "kg-subsidy-calculator" },
  { route: "/tools/s1-discretionary-matcher", file: "src/components/S1DiscretionaryMatcherPage.tsx", viaToolGuide: "s1-discretionary-matcher" },
  { route: "/tools/school-net-map", file: "src/components/SchoolNetMapPage.tsx", viaToolGuide: "school-net-map" },
  { route: "/tools/primary-to-secondary-pathways", file: "src/components/P2SPathwaysPage.tsx", viaToolGuide: "primary-to-secondary-pathways" },
  { route: "/tools/hk-education-cost-calculator", file: "src/components/EducationCostCalculatorPage.tsx", viaToolGuide: "hk-education-cost-calculator" },
  { route: "/tools/admissions-calendar-2027", file: "src/components/AdmissionsCalendarPage.tsx", viaDirect: true },
];

for (const item of toolChecks) {
  const src = read(item.file);
  if (item.viaToolGuide) {
    assert.ok(src.includes(`slug="${item.viaToolGuide}"`) || src.includes(`slug='${item.viaToolGuide}'`), `${item.route}: expected ToolGuide slug="${item.viaToolGuide}"`);
  } else {
    assert.ok(src.includes('"@type": "WebApplication"'), `${item.route}: expected WebApplication JSON-LD`);
    assert.ok(src.includes("<ParentFaq"), `${item.route}: expected ParentFaq (FAQPage)`);
  }
}

// 4. All 4 flagship reports must emit Dataset JSON-LD and all tc/sc distribution assets must exist
const flagshipReports = [
  {
    route: "/lists/primary-fee-changes",
    file: "src/components/PrimaryFeeReport.tsx",
    assets: (loc) => [
      `public/data/primary-fee-changes-${loc}.csv`,
      `public/data/primary-fee-changes-${loc}.pdf`,
      `public/data/primary-fee-changes-${loc}.png`,
      `public/data/primary-fee-changes-${loc}-press.md`,
    ],
  },
  {
    route: "/lists/p1-allocation-2025",
    file: "src/components/PartBReport.tsx",
    assets: (loc) => [
      `public/data/p1-part-b-2024-25-${loc}.csv`,
      `public/data/p1-part-b-2024-25-${loc}.pdf`,
      `public/data/p1-part-b-2024-25-${loc}.png`,
      `public/data/p1-part-b-2024-25-${loc}-press.md`,
    ],
  },
  {
    route: "/lists/kg-closures-vacancies",
    file: "src/components/KgVacancyReport.tsx",
    assets: (loc) => [
      `public/data/kg-closures-vacancies-districts-${loc}.csv`,
      `public/data/kg-closures-vacancies-schools-${loc}.csv`,
      `public/data/kg-closures-vacancies-${loc}.pdf`,
      `public/data/kg-closures-vacancies-${loc}.png`,
      `public/data/kg-closures-vacancies-${loc}-press.md`,
    ],
  },
  {
    route: "/lists/secondary-emi-dse-2026",
    file: "src/components/SecondaryEmiDseReport.tsx",
    assets: (loc) => [
      `public/data/secondary-emi-dse-2026-districts-${loc}.csv`,
      `public/data/secondary-emi-dse-2026-schools-${loc}.csv`,
      `public/data/secondary-emi-dse-2026-${loc}.pdf`,
      `public/data/secondary-emi-dse-2026-${loc}.png`,
      `public/data/secondary-emi-dse-2026-${loc}-press.md`,
    ],
  },
];

let assetCount = 0;
for (const rep of flagshipReports) {
  const src = read(rep.file);
  assert.ok(src.includes("datasetJsonLd("), `${rep.route}: missing datasetJsonLd call`);
  assert.ok(src.includes("application/ld+json"), `${rep.route}: missing ld+json script tag`);
  for (const loc of ["tc", "sc"]) {
    for (const rel of rep.assets(loc)) {
      const full = path.join(ROOT, rel);
      assert.ok(fs.existsSync(full), `${rep.route} (${loc}): missing asset ${rel}`);
      assert.ok(fs.statSync(full).size > 0, `${rep.route} (${loc}): empty asset ${rel}`);
      assetCount += 1;
    }
  }
}

// 5. GEO & E-E-A-T guardrails: llms.txt, llms-full.txt, 4 trust routes, security headers, and clean sitemap
const navigationDate = (file) => read(file).match(/20\d{2}-\d{2}-\d{2}/)?.[0];
const release = navigationDate("public/llms.txt");
assert.ok(release >= "2026-12-31", "Update the navigation index for the evidence release");
assert.equal(navigationDate("public/llms-full.txt"), release, "Both navigation files need the same revision");
for (const file of ["public/llms.txt", "public/llms-full.txt"]) {
  for (const marker of ["701", "95 项", "61 项", "学士实际入读人数或比例", "/tools/primary-transfer", "/tools/international-school-fees", "/tools/dse-jupas-calculator"]) {
    assert.ok(read(file).includes(marker), file + " missing " + marker);
  }
}
assert.ok(read("public/llms-full.txt").includes("secondary-emi-dse-2026"), "public/llms-full.txt missing benchmark datasets");

for (const slug of ["about", "contact", "privacy", "terms"]) {
  assert.ok(fs.existsSync(path.join(ROOT, `src/app/(tc)/${slug}/page.tsx`)), `Missing TC trust page /${slug}`);
  assert.ok(fs.existsSync(path.join(ROOT, `src/app/(sc)/cn/${slug}/page.tsx`)), `Missing SC trust page /cn/${slug}`);
}

const nextCfg = read("next.config.ts");
for (const h of ["X-Content-Type-Options", "X-Frame-Options", "Referrer-Policy", "Permissions-Policy", "Content-Security-Policy"]) {
  assert.ok(nextCfg.includes(h), `next.config.ts missing security header ${h}`);
}

assert.ok(!fs.existsSync(path.join(ROOT, "src/app/sitemap.ts")), "src/app/sitemap.ts must be replaced by Sitemap Index + split routes");
const sitemapSrc = read("src/lib/sitemaps.ts");
assert.ok(!sitemapSrc.includes("directoryPagePath"), "src/lib/sitemaps.ts should not emit paginated /directory/page/N URLs");
for (const section of ["core", "reports", "blog", "schools", "estates"]) {
  assert.ok(sitemapSrc.includes(`"${section}"`), `src/lib/sitemaps.ts missing section ${section}`);
}
for (const rel of ["src/app/sitemap.xml/route.ts", "src/app/sitemaps/[section]/route.ts"]) {
  assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing ${rel}`);
  assert.ok(read(rel).includes('dynamic = "force-static"'), `${rel} must use force-static`);
}

// 6. Report client split JSON data checks (439 secondary + 708 KG)
for (const [rel, expectedLen] of [
  ["public/directory-data/secondary-emi-dse-schools-tc.json", 439],
  ["public/directory-data/secondary-emi-dse-schools-sc.json", 439],
  ["public/directory-data/kg-vacancy-schools-tc.json", 708],
  ["public/directory-data/kg-vacancy-schools-sc.json", 708],
]) {
  const rows = JSON.parse(read(rel));
  if (rel.includes("kg-vacancy-schools")) {
    const y = rows.filter(row => row.k1 === "Y");
    assert.equal(new Set(rows.map(row => row.scrn)).size, 708, rel);
    assert.equal(y.length, 550, rel);
    assert.equal(y.filter(row => row.sessions.includes("全日")).length, 475, rel);
    assert.deepEqual(rows.filter(row => !row.sessions).map(row => row.scrn), ["532550-0002"], rel);
    assert.match(rows.find(row => row.scrn === "532550-0002").site, /大南街221.*2026年9月/, rel);
    const pairs = new Map();
    for (const row of rows) {
      const school = row.scrn.slice(0, 6);
      if (!pairs.has(school)) pairs.set(school, []);
      pairs.get(school).push(row);
    }
    const shared = Array.from(pairs.values()).filter(pair => pair.length > 1);
    assert.equal(shared.length, 7, rel);
    assert.ok(shared.every(pair => pair.length === 2 && pair.every(row => row.site)), rel);
    assert.equal(shared.filter(([a, b]) => a.k1 !== b.k1).length, 4, rel);
  }
  assert.equal(rows.length, expectedLen, `${rel}: expected ${expectedLen} rows, got ${rows.length}`);
}

// 7. Phase 3 checks: 18 district Band/ranking capture + 26-page /en route cluster
const districtPageSrc = read("src/app/(tc)/districts/[slug]/page.tsx");
assert.ok(districtPageSrc.includes("<ParentFaq"), "District page must emit ParentFaq (FAQPage)");
assert.ok(districtPageSrc.includes("district-secondary"), "District page must render secondary transparency summary");

const enLayoutSrc = read("src/app/(en)/layout.tsx");
assert.ok(enLayoutSrc.includes('lang="en"'), "src/app/(en)/layout.tsx must set lang=\"en\"");

const enFiles = [
  "src/app/(en)/en/page.tsx",
  "src/app/(en)/en/datasets/secondary-emi-dse-2026/page.tsx",
  "src/app/(en)/en/datasets/kg-closures-vacancies/page.tsx",
  "src/app/(en)/en/datasets/primary-fee-changes/page.tsx",
  "src/app/(en)/en/datasets/p1-allocation-2025/page.tsx",
  "src/app/(en)/en/guides/primary-one-admission/page.tsx",
  "src/app/(en)/en/guides/secondary-school-places-allocation/page.tsx",
  "src/app/(en)/en/guides/dss-and-private-school-fees/page.tsx",
  "src/app/(en)/en/districts/[slug]/page.tsx",
];

for (const rel of enFiles) {
  assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing /en route file ${rel}`);
  if (rel.includes("/en/datasets/")) {
    assert.ok(read(rel).includes("enDatasetJsonLd("), `${rel}: missing enDatasetJsonLd call`);
  }
}

assert.ok(sitemapSrc.includes("/en/datasets/secondary-emi-dse-2026"), "sitemaps.ts missing /en dataset routes");
assert.ok(sitemapSrc.includes("/en/districts/${d.slug}"), "sitemaps.ts missing /en/districts/[slug]");
assert.ok(read("public/llms.txt").includes("/en/datasets/secondary-emi-dse-2026"), "public/llms.txt missing /en cluster");
assert.ok(read("public/llms-full.txt").includes("/en/datasets/secondary-emi-dse-2026"), "public/llms-full.txt missing /en cluster");

// 8. Tool-data static JSON route handler check
const toolDataRouteRel = "src/app/api/tool-data/[tool]/[locale]/route.ts";
assert.ok(fs.existsSync(path.join(ROOT, toolDataRouteRel)), `Missing ${toolDataRouteRel}`);
const toolDataRouteSrc = read(toolDataRouteRel);
assert.ok(toolDataRouteSrc.includes('dynamic = "force-static"'), "tool-data route must use force-static");
for (const key of ["s1-matcher", "p2s-pathways", "education-cost"]) {
  assert.ok(toolDataRouteSrc.includes(key), `tool-data route missing tool key ${key}`);
}

// 9. Admissions calendar ISR check (no server searchParams forcing dynamic MISS)
for (const rel of [
  "src/app/(tc)/tools/admissions-calendar-2027/page.tsx",
  "src/app/(sc)/cn/tools/admissions-calendar-2027/page.tsx",
]) {
  const src = read(rel);
  assert.ok(src.includes("revalidate = 86400"), `${rel}: expected revalidate = 86400 ISR config`);
  assert.ok(!src.includes("searchParams"), `${rel}: must not read searchParams on server`);
}

// 10. Dynamic /og route + Blog/School Answer Capsules check
assert.ok(fs.existsSync(path.join(ROOT, "src/app/og/route.tsx")), "Missing src/app/og/route.tsx");
assert.ok(fs.existsSync(path.join(ROOT, "src/lib/og-image.ts")), "Missing src/lib/og-image.ts");
assert.ok(read("src/lib/blog.ts").includes("buildOgImageUrl("), "blog.ts must fall back to dynamic /og for missing cover PNGs");
assert.ok(read("src/app/(tc)/blog/[slug]/page.tsx").includes("article-answer-capsule"), "Blog post page missing article-answer-capsule");
const schoolProfileSrc = read("src/components/schools/SchoolProfilePage.tsx");
assert.ok(schoolProfileSrc.includes("school-answer-capsule"), "SchoolProfilePage missing school-answer-capsule");
assert.ok(schoolProfileSrc.includes("buildOgImageUrl("), "SchoolProfilePage missing buildOgImageUrl");

console.log(
  JSON.stringify({
    ok: true,
    toolRoutesChecked: toolChecks.length,
    flagshipDatasetsChecked: flagshipReports.length,
    distributionFilesVerified: assetCount,
    trustPagesChecked: 8,
    lazyClientFilesChecked: 4,
    enFilesChecked: enFiles.length,
    toolDataStaticApisChecked: 3,
    calendarIsrChecked: 2,
    ogAndCapsulesChecked: true,
  }),
);

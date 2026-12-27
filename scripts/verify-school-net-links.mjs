// Usage: node scripts/verify-school-net-links.mjs http://127.0.0.1:3587 > links.json
// Read-only. Walk every map school and both locales against a running local build.
import assert from "node:assert/strict";
import fs from "node:fs";

const root = new URL(process.argv[2]);
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(root.hostname), "Use a local preview");
const content = name => JSON.parse(fs.readFileSync(new URL(`../src/content/${name}.json`, import.meta.url), "utf8"));
const { nets } = content("p1-nets");
const exclusions = content("directory-search-exclusions-2026-12");
const schools = new Map(content("selection-primary").map(s => [s.id, s]));
const rows = nets.flatMap(({ net, schools: list }) => list.map(({ no, name }) => {
  const school = schools.get(no);
  assert.equal(school?.net, net, `Net mismatch: ${no} ${name}`);
  return { net, id: no, name, slug: school.slug };
}));
assert.equal(new Set(rows.map(s => s.slug)).size, rows.length);
const get = path => fetch(new URL(path, root), { redirect: "manual", signal: AbortSignal.timeout(120_000) });
// The map initially displays a single net. Catch missing stage or language
// prefixes in the rendered links, even if the redirect also works.
for (const prefix of ["", "/cn"]) {
  const landing = await get(prefix + "/tools/school-net-map");
  assert.equal(landing.status, 200);
  const main = (await landing.text()).match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1] ?? "";
  const urls = new Set(Array.from(main.matchAll(/href="([^"]+)"/g), m => m[1]));
  const visible = rows.filter(({ slug }) => urls.has(`${prefix}/schools/primary/${slug}`));
  assert.ok(visible.length, "No localized map links");
  assert.deepEqual(visible, rows.filter(s => s.net === visible[0].net), "Incomplete map links");
  const probe = await get(`${prefix}/schools/${visible[0].slug}?source=map`);
  assert.equal(probe.status, 308);
  assert.equal(new URL(probe.headers.get("location"), root).search, "?source=map");
  await probe.text();
}

const sitemap = await get("/sitemaps/schools.xml");
assert.equal(sitemap.status, 200);
const listed = new Set(Array.from((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g), m => new URL(m[1]).pathname));

async function check({ slug, net, name, id }, prefix) {
  const legacy = `${prefix}/schools/${slug}`;
  const path = `${prefix}/schools/primary/${slug}`;
  const key = "primary/" + slug;
  const indexable = !(exclusions.both.includes(key) || (prefix && exclusions.simplifiedOnly.includes(key)));
  assert.ok(!listed.has(legacy));
  assert.equal(listed.has(path), indexable);
  const old = await get(legacy);
  assert.equal(old.status, 308);
  assert.equal(new URL(old.headers.get("location"), root).href, new URL(path, root).href);
  await old.text();
  const target = await get(path);
  assert.equal(target.status, 200);
  const html = await target.text();
  assert.ok(html.includes('rel="canonical" href="https://hkschool.guide' + path + '"'));
  const robots = html.match(/<meta name="robots" content="([^"]+)"/)?.[1];
  assert.ok(robots);
  assert.equal(robots.includes("noindex"), !indexable);
  const school = Array.from(html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs))
    .flatMap(m => JSON.parse(m[1])["@graph"] || []).find(d => d["@type"] === "School");
  assert.equal(school?.identifier?.value, id);
  const title = html.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1]
    ?.replace(/<!--.*?-->/gs, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  const validTitles = [school.name];
  if (Array.isArray(school.alternateName)) {
    for (const alias of school.alternateName) validTitles.push(`${school.name}（${alias}）`);
  }
  assert.ok(validTitles.includes(title), `Heading mismatch: ${title} vs ${school.name}`);
  return { legacy, from: old.status, path, status: target.status, net, id, name, title, robots, sitemap: listed.has(path) };
}

const checks = rows.flatMap(r => ["", "/cn"].map(prefix => ({ r, prefix })));
const results = [];
let processed = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job; (job = checks.shift());) {
    const { r, prefix } = job;
    try {
      results.push(await check(r, prefix));
    } catch (err) {
      console.error(prefix, r.slug, err.message);
      process.exitCode = 1;
    }
    if (++processed % 100 === 0) console.error(processed, "checked");
  }
}));
console.log(JSON.stringify(results.sort((a, b) => a.legacy.localeCompare(b.legacy)), null, 2));
console.error(`${nets.length} nets, ${rows.length} schools, ${results.length} of ${processed} bilingual checks passed`);

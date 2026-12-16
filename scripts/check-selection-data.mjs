import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const data = (name) => JSON.parse(readFileSync(new URL("../src/content/" + name + ".json", import.meta.url)));
const distinct = (rows, key) => {
  const values = rows.map((row) => row[key]);
  assert.ok(values.every(Boolean), "Missing " + key);
  assert.equal(new Set(values).size, rows.length, "Duplicate " + key);
};
const ps = data("selection-primary");
const ss = data("selection-secondary");
const kg = data("selection-kg");
const pairs = data("selection-pairs");
const visits = data("selection-events");
const estates = data("estate-school-nets");
const nets = data("p1-nets").nets;
const placement = data("p1-allocation-history").netResultsByYear["2025"];
const schoolNets = new Map(nets.flatMap((row) => row.schools.map((s) => [s.no, row.net])));
const byId = new Map(ps.map((s) => [s.id, s]));
const allNames = new Set(estates.map((e) => e.slug));
const blog = new Set(data("blog-meta").map((p) => p.slug));
for (const rows of [ps, ss, visits]) distinct(rows, "id");
for (const rows of [estates, pairs, ps, ss]) distinct(rows, "slug");
distinct(kg, "url");
for (const [id, net] of schoolNets) assert.equal(byId.get(id)?.net, net, id);
for (const p of ps) {
  assert.equal(p.net, schoolNets.get(p.id) ?? "", p.name);
  assert.equal(p.assess.length, 4);
  assert.ok(p.assess.every((n) => /^\d+$/.test(n)));
  if (["直資", "私立"].includes(p.kind)) {
    assert.ok(p.cert.includes(p.amount.toLocaleString("en-US")), p.name);
    assert.match(p.effective, /^\d\d\.\d\d\.\d{4}$/);
  }
}
assert.equal(new Set(ss.map((s) => s.district)).size, 18);
const outcomeScopes = new Set([
  "學士入讀人數或比例", "畢業去向分布", "取錄或升學意向", "分科成績或達標率",
  "較早屆別", "個別例子或跨屆資料", "尚待補證",
]);
for (const s of ss) {
  assert.ok(s.central || s.dp, s.name);
  assert.ok(outcomeScopes.has(s.outcomeScope), s.name);
  assert.notEqual(Boolean(s.exam), Boolean(s.outcomeGap), s.name);
  assert.equal(s.outcomeScope === "尚待補證", Boolean(s.outcomeGap), s.name);
  if (s.outcomeGap) {
    assert.ok(s.outcomeGap.note.trim(), s.name);
    continue;
  }
  assert.ok(s.exam.cohort.trim(), s.name);
  assert.ok(s.exam.results.every((value) => value.trim()), s.name);
  if (s.outcomeScope === "學士入讀人數或比例") {
    assert.match(s.exam.cohort, /202[56]/, s.name);
    const destination = s.exam.results[2];
    assert.match(destination, /[0-9]+(?:人|%|成)|近[一二三四五六七八九]成/, s.name);
    assert.match(destination, /入讀|升讀|讀本地學位/, s.name);
    assert.match(destination, /學位|學士/, s.name);
  }
  assert.ok(blog.has(s.exam.article), s.name);
  assert.equal(s.exam.results.length, 3);
  assert.match([s.exam.cohort, ...s.exam.results].join(" "), /20\d\d/, s.name);
  assert.ok(
    s.exam.refs.some(([u]) => /^https?:/.test(u)),
    s.name,
  );
}
for (const k of kg) assert.ok(k.free || k.day, k.name);
for (const v of visits) {
  assert.ok(!v.guide || blog.has(v.guide));
  assert.ok(!v.finish || v.finish > v.start);
  assert.match(v.source, /^https:\/\//);
}
for (const e of estates) {
  assert.ok(e.addresses.length && e.nets.length);
  for (const a of e.addresses) assert.ok(a.net === null || e.nets.includes(a.net), e.name);
  for (const s of e.relatedSlugs ?? []) assert.ok(allNames.has(s), s);
}
assert.equal(new Set(pairs.map((p) => [p.a, p.b].sort().join("/"))).size, pairs.length);
for (const p of pairs) {
  assert.notEqual(p.a, p.b);
  const a = byId.get(p.a),
    b = byId.get(p.b);
  assert.ok(a.net && a.net === b.net, p.slug);
  assert.ok(a.sex === b.sex || [a.sex, b.sex].includes("男女"));
}
assert.equal(placement.length, 36);
assert.deepEqual(
  ["homeNetTop3", "homeNet4to10", "homeNetBeyond10"].map((key) => placement.reduce((t, r) => t + r[key], 0)),
  [13218, 2597, 1273],
);
console.log({
  estates: estates.length,
  schoolNets: schoolNets.size,
  primary: ps.length,
  secondary: ss.length,
  secondaryEvidence: ss.filter((r) => r.exam).length,
  secondaryDegreeEnrolled: ss.filter((r) => r.outcomeScope === "學士入讀人數或比例").length,
  secondaryPending: ss.filter((r) => r.outcomeGap).length,
  kgCampuses: kg.length,
  pairs: pairs.length,
  visits: visits.length,
});

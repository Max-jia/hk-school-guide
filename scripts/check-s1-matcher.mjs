import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const secondary = JSON.parse(fs.readFileSync(path.join(root, "src/content/selection-secondary.json"), "utf8"));
const events = JSON.parse(fs.readFileSync(path.join(root, "src/content/selection-events.json"), "utf8"));
const matcherSource = fs.readFileSync(path.join(root, "src/lib/s1-matcher-data.ts"), "utf8");

assert.equal(secondary.length, 439);
assert.equal(secondary.filter((s) => s.dp === "接受自行分配申請").length, 392);
assert.equal(secondary.filter((s) => s.outcomeScope === "學士入讀人數或比例").length, 80);

const ids = new Set(secondary.map((s) => s.id));
assert.equal(ids.size, 439);

const guideEntries = [...matcherSource.matchAll(/(\d+):\s*"([a-z0-9-]+-s1-interview-2027)"/g)];
assert.equal(guideEntries.length, 40, `Expected 40 S1 interview guide entries, got ${guideEntries.length}`);
for (const [, idStr] of guideEntries) {
  assert(ids.has(Number(idStr)), `Unknown school ID in S1_INTERVIEW_GUIDE_BY_ID: ${idStr}`);
}
assert.equal(new Set(guideEntries.map((m) => m[2])).size, 40, "Duplicate guide slugs");

const s1Events = events.filter((e) => e.what.includes("中一") || e.guide.includes("s1-interview"));
assert.equal(s1Events.length, 16);
const names = new Set(secondary.map((s) => s.name));
for (const ev of s1Events) {
  assert(names.has(ev.school), `Unmatched S1 interview school name: ${ev.school}`);
}

console.log(JSON.stringify({
  secondary: secondary.length,
  participatingDp: 392,
  degreeEnrolled: 80,
  interviewGuides: 40,
  s1Events: s1Events.length,
}));

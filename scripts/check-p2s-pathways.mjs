import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const primary = JSON.parse(readFileSync("src/content/selection-primary.json", "utf8"));
const secondary = JSON.parse(readFileSync("src/content/selection-secondary.json", "utf8"));

const ALIASES = {
  "匯基書院（東九龍）": "滙基書院（東九龍）",
  "伊利沙伯官立中學": "伊利沙伯中學",
  "九龍工業中學": "九龍工業學校",
  "梁文燕紀念中學": "梁文燕紀念中學（沙田）",
  "天水圍循道衛理中學": "天水圍循道衞理中學",
};

const secNames = new Set(secondary.map((s) => s.name));
const linkedPrimary = primary.filter((p) => p.route && p.route.trim());

const typeCounts = { "一條龍": 0, "直屬": 0, "聯繫": 0 };
let totalRefs = 0;
let matchedRefs = 0;
const unmatched = [];

for (const p of linkedPrimary) {
  const [prefix, rhs = ""] = p.route.split("：", 2);
  assert.ok(prefix in typeCounts, `Unexpected route prefix: ${prefix}`);
  typeCounts[prefix] += 1;

  for (const raw of rhs.split(/[、,，；;]/).map((x) => x.trim()).filter(Boolean)) {
    totalRefs += 1;
    const resolved =
      raw === "本校" && p.name.includes("王錦輝")
        ? "香港浸會大學附屬學校王錦輝中小學"
        : ALIASES[raw] ?? raw;
    if (secNames.has(resolved)) {
      matchedRefs += 1;
    } else {
      unmatched.push({ primary: p.name, raw });
    }
  }
}

assert.equal(linkedPrimary.length, 135, "Expected 135 linked primary schools");
assert.equal(typeCounts["一條龍"], 32, "Expected 32 through-train primary schools");
assert.equal(typeCounts["直屬"], 28, "Expected 28 direct primary schools");
assert.equal(typeCounts["聯繫"], 75, "Expected 75 feeder primary schools");
assert.equal(totalRefs, 212, "Expected 212 total secondary refs");
assert.equal(matchedRefs, 209, "Expected 209 matched secondary refs");
assert.deepEqual(
  unmatched.map((u) => u.raw),
  ["滬江維多利亞學校", "美國國際學校", "國際基督教優質音樂中學暨小學"],
  "Unexpected unmatched secondary schools"
);

console.log(
  JSON.stringify({
    totalPrimary: linkedPrimary.length,
    typeCounts,
    totalRefs,
    matchedRefs,
    unmatchedCount: unmatched.length,
  })
);

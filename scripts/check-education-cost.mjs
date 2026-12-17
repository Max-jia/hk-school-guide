import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const kgData = JSON.parse(readFileSync("src/content/selection-kg.json", "utf8"));
const primaryFeeData = JSON.parse(readFileSync("src/content/primary-fee-history.json", "utf8"));
const secDirData = JSON.parse(readFileSync("src/content/secondary-school-directory-2025-2026.json", "utf8"));

function parseMoney(val) {
  if (typeof val === "number") return Number.isFinite(val) ? Math.round(val) : 0;
  if (typeof val !== "string") return 0;
  const trimmed = val.trim();
  if (!trimmed || trimmed === "None" || trimmed === "免費" || trimmed === "-") return 0;
  const m = trimmed.match(/[\d,]+/);
  return m ? Number.parseInt(m[0].replaceAll(",", ""), 10) : 0;
}

assert.equal(kgData.length, 716, `Expected 716 KG campuses, got ${kgData.length}`);
for (const k of kgData) {
  const fee = parseMoney(k.day);
  assert.ok(Number.isFinite(fee) && fee >= 0, `Invalid KG fee for ${k.name}: ${k.day}`);
}

const positivePrimaries = primaryFeeData.rows.filter(
  (r) => typeof r.cert === "number" && r.cert > 0
);
assert.equal(
  positivePrimaries.length,
  93,
  `Expected 93 primary fee certs, got ${positivePrimaries.length}`
);

const dssSecondaries = secDirData.schools.filter((s) => s.schoolType === "DSS");
assert.equal(
  dssSecondaries.length,
  56,
  `Expected 56 DSS secondaries, got ${dssSecondaries.length}`
);

let deliaCount = 0;
for (const s of dssSecondaries) {
  const feesObj = s.annualTuitionFeesHKD ?? {};
  const arr = ["S1", "S2", "S3", "S4", "S5", "S6"].map((lvl) => parseMoney(feesObj[lvl]));
  const total = arr.reduce((a, b) => a + b, 0);
  assert.ok(total > 0, `Expected positive 6-year fee for DSS ${s.names.tc}`);
  if (s.names.tc.includes("地利亞")) {
    assert.deepEqual(arr, [0, 0, 0, 3000, 3000, 3000]);
    deliaCount += 1;
  }
}
assert.equal(deliaCount, 4, "Expected 4 Delia DSS schools with [0,0,0,3000,3000,3000]");

const dgs = dssSecondaries.find((s) => s.id === "diocesan-girls-school-f09223");
assert.ok(dgs, "Missing DGS preset");
const dgs6y = ["S1", "S2", "S3", "S4", "S5", "S6"]
  .map((l) => parseMoney(dgs.annualTuitionFeesHKD[l]))
  .reduce((a, b) => a + b, 0);
assert.equal(dgs6y, 252000, "Expected DGS 6-year total 252000");

console.log(
  JSON.stringify({
    kgCount: kgData.length,
    primaryCertCount: positivePrimaries.length,
    dssSecondaryCount: dssSecondaries.length,
    deliaVerified: deliaCount,
    dgsSixYearTotal: dgs6y,
  })
);

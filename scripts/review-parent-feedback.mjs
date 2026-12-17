import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const STORE_PATH = path.join(ROOT, "src/content/parent-feedback-verified.json");
const META_PATH = path.join(ROOT, "src/content/report-meta.json");

const ALLOWED_TERMS = new Set(["2025/26", "2026/27", "2027/28"]);
const FORBIDDEN_NOTE_RE = /@|https?:|www\.|\d(?:[\s-]*\d){6}|[\u0000-\u001f]/iu;
const GROUP_OVERVIEWS = new Set([
  "victoria",
  "esf-kindergartens",
  "tutor",
  "ycis",
  "st-hilarys-kg",
  "llc-sau-tak",
  "pui-kiu-international-kindergarten",
]);

function loadSchoolSlugs() {
  const meta = JSON.parse(fs.readFileSync(META_PATH, "utf8"));
  const all = [
    ...(meta.PS_REPORTS ?? []),
    ...(meta.KG_REPORTS ?? []),
    ...(meta.SS_REPORTS ?? []),
  ];
  const validSchoolSlugs = new Set();
  for (const row of all) {
    if (row.t === "archive" || row.t === "brand" || GROUP_OVERVIEWS.has(row.c)) continue;
    validSchoolSlugs.add(row.c);
  }
  return validSchoolSlugs;
}

function validateStore() {
  const raw = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
  assert.equal(typeof raw.updatedAt, "string", "updatedAt must be string");
  assert.match(raw.updatedAt, /^\d{4}-\d{2}-\d{2}$/, "updatedAt must be YYYY-MM-DD");
  assert.equal(typeof raw.policy, "string", "policy must be string");
  assert.ok(raw.policy.length > 0, "policy must be non-empty");
  assert.equal(typeof raw.bySlug, "object", "bySlug must be an object");
  assert.ok(raw.bySlug !== null && !Array.isArray(raw.bySlug), "bySlug must be a plain object");

  const validSlugs = loadSchoolSlugs();
  let totalEntries = 0;

  for (const [slug, entries] of Object.entries(raw.bySlug)) {
    assert.ok(validSlugs.has(slug), `Slug not eligible for school-level parent feedback: ${slug}`);
    assert.ok(Array.isArray(entries), `bySlug[${slug}] must be an array`);
    for (const [idx, item] of entries.entries()) {
      const ctx = `${slug}[${idx}]`;
      assert.equal(typeof item.id, "string", `${ctx}.id must be string`);
      assert.ok(item.id.trim().length > 0, `${ctx}.id cannot be empty`);
      assert.ok(ALLOWED_TERMS.has(item.term), `${ctx}.term invalid: ${item.term}`);
      for (const scoreKey of ["workload", "english", "recommend"]) {
        const val = item[scoreKey];
        assert.ok(
          Number.isInteger(val) && val >= 0 && val <= 5,
          `${ctx}.${scoreKey} must be integer 0..5, got ${val}`,
        );
      }
      const note = typeof item.note === "string" ? item.note.trim() : "";
      assert.ok(note.length <= 160, `${ctx}.note exceeds 160 chars`);
      assert.ok(!FORBIDDEN_NOTE_RE.test(note), `${ctx}.note matched forbidden PII/URL pattern`);
      assert.ok(
        note.length > 0 || item.workload > 0 || item.english > 0 || item.recommend > 0,
        `${ctx} must contain at least a note or a non-zero score`,
      );
      if (item.verifiedAt !== undefined) {
        assert.match(String(item.verifiedAt), /^\d{4}-\d{2}-\d{2}$/, `${ctx}.verifiedAt invalid`);
      }
      totalEntries += 1;
    }
  }

  console.log(
    JSON.stringify({
      ok: true,
      updatedAt: raw.updatedAt,
      eligibleSchoolSlugs: validSlugs.size,
      slugsWithFeedback: Object.keys(raw.bySlug).length,
      totalVerifiedEntries: totalEntries,
    }),
  );
}

async function redisCmd(baseUrl, token, args) {
  const res = await fetch(baseUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) {
    throw new Error(`KV REST HTTP ${res.status}: ${await res.text()}`);
  }
  const body = await res.json();
  if (body.error) throw new Error(`KV error: ${body.error}`);
  return body.result;
}

async function exportPending(outPath) {
  const baseUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
  if (!baseUrl || !token) {
    console.log(
      JSON.stringify({
        exported: false,
        reason: "Missing KV_REST_API_URL / KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_*) env vars.",
      }),
    );
    return;
  }

  let cursor = "0";
  const keys = [];
  do {
    const [nextCursor, batch] = await redisCmd(baseUrl, token, [
      "SCAN",
      cursor,
      "MATCH",
      "parent:pending:*",
      "COUNT",
      "100",
    ]);
    cursor = String(nextCursor);
    if (Array.isArray(batch)) keys.push(...batch);
  } while (cursor !== "0");

  const records = [];
  for (const key of keys) {
    const val = await redisCmd(baseUrl, token, ["GET", key]);
    if (!val) continue;
    try {
      records.push({ key, ...JSON.parse(val) });
    } catch {
      records.push({ key, raw: val });
    }
  }
  records.sort((a, b) => String(b.receivedAt ?? "").localeCompare(String(a.receivedAt ?? "")));

  if (outPath) {
    const abs = path.resolve(ROOT, outPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, JSON.stringify({ exportedAt: new Date().toISOString(), count: records.length, records }, null, 2) + "\n", "utf8");
    console.log(JSON.stringify({ exported: true, count: records.length, outPath }));
  } else {
    console.log(JSON.stringify({ exported: true, count: records.length, records }, null, 2));
  }
}

const args = process.argv.slice(2);
if (args.includes("--export")) {
  const idx = args.indexOf("--out");
  const outPath = idx >= 0 ? args[idx + 1] : "";
  await exportPending(outPath);
} else {
  validateStore();
}

#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PKG_DIR = path.join(ROOT, "docs/outreach/hk-school-open-data");
const DATA_DIR = path.join(ROOT, "public/data");

const DATA_FILES = [
  "secondary-emi-dse-2026-districts-tc.csv",
  "secondary-emi-dse-2026-districts-sc.csv",
  "secondary-emi-dse-2026-schools-tc.csv",
  "secondary-emi-dse-2026-schools-sc.csv",
  "secondary-emi-dse-2026-tc-press.md",
  "secondary-emi-dse-2026-sc-press.md",
  "kg-closures-vacancies-districts-tc.csv",
  "kg-closures-vacancies-districts-sc.csv",
  "kg-closures-vacancies-schools-tc.csv",
  "kg-closures-vacancies-schools-sc.csv",
  "kg-closures-vacancies-tc-press.md",
  "kg-closures-vacancies-sc-press.md",
  "primary-fee-changes-tc.csv",
  "primary-fee-changes-sc.csv",
  "primary-fee-changes-tc-press.md",
  "primary-fee-changes-sc-press.md",
  "p1-part-b-2024-25-tc.csv",
  "p1-part-b-2024-25-sc.csv",
  "p1-part-b-2024-25-tc-press.md",
  "p1-part-b-2024-25-sc-press.md",
];

const PKG_DOCS = ["README.md", "CITATION.cff", "LICENSE"];

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const outIdx = args.indexOf("--out");
const outDir = outIdx >= 0 && args[outIdx + 1] ? path.resolve(args[outIdx + 1]) : null;

if (!dryRun && !outDir) {
  console.error("Usage: node sync-datasets.mjs --dry-run | --out <target-dir>");
  process.exit(1);
}

const manifest = [];

for (const file of DATA_FILES) {
  const src = path.join(DATA_DIR, file);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing dataset artifact: ${src}`);
  }
  const buf = fs.readFileSync(src);
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  const targetSub = file.endsWith(".csv") ? path.join("datasets", file) : path.join("press", file);
  manifest.push({ file: targetSub, bytes: buf.length, sha256 });

  if (!dryRun && outDir) {
    const dest = path.join(outDir, targetSub);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buf);
  }
}

for (const doc of PKG_DOCS) {
  const src = path.join(PKG_DIR, doc);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing package doc: ${src}`);
  }
  const buf = fs.readFileSync(src);
  if (!dryRun && outDir) {
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, doc), buf);
  }
}

if (!dryRun && outDir) {
  fs.writeFileSync(
    path.join(outDir, "manifest.json"),
    JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), files: manifest }, null, 2),
  );
}

console.log(
  JSON.stringify({
    ok: true,
    dryRun,
    outDir: outDir ?? null,
    dataFilesVerified: DATA_FILES.length,
    packageDocsVerified: PKG_DOCS.length,
  }),
);

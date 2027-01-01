import fs from "node:fs";
import path from "node:path";
import * as OpenCC from "opencc-js";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public/directory-data");
const toSimp = OpenCC.Converter({ from: "hk", to: "cn" });

const tcText = (s) => String(s ?? "");
const scText = (s) => toSimp(String(s ?? "")).replace(/梁𨱇琚/g, "梁銶琚");

const secondaryData = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src/content/secondary-emi-dse-2026.json"), "utf8"),
);
const kgData = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src/content/kg-closures-vacancies.json"), "utf8"),
);

const locations = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src/content/kg-vacancy-locations.json"), "utf8"),
);
if (kgData.schools.some(s => !Object.hasOwn(locations.sessions, s.scrn) || s.asAt !== locations.vacancyAsAt)) {
  throw new Error("Reconcile the vacancy snapshot with the school location file before updating.");
}

fs.mkdirSync(OUT_DIR, { recursive: true });

for (const locale of ["tc", "sc"]) {
  const t = locale === "tc" ? tcText : scText;

  const secondaryRows = secondaryData.schools.map((s) => {
    const moiTier = s.moiTier;
    const moiRaw =
      moiTier === "emi"
        ? "英文欄列數學"
        : moiTier === "mix"
          ? "僅班組欄列數學"
          : "兩欄未列數學";
    const dpText = s.dp || "接受自行分配申請";
    const scName = scText(s.name);
    const scDist = scText(s.districtZh);
    return {
      id: s.id,
      nameTc: s.name,
      nameLabel: t(s.name),
      searchKey: `${s.name}|${scName}|${s.districtZh}|${scDist}|${s.slug}`.toLowerCase(),
      slug: s.slug,
      districtSlug: s.districtSlug,
      districtLabel: t(s.districtZh),
      kindRaw: s.kind,
      kindLabel: t(s.kind),
      sexLabel: t(s.sex),
      classes: s.classes,
      moiTier,
      moiLabel: t(moiRaw),
      enSubjectsLabel: t(s.enSubjects),
      mixNoteLabel: t(s.mixNote),
      isDpParticipating: s.dp !== "不接受自行分配申請",
      dpLabel: t(dpText),
      centralLabel: t(s.central),
      outcomeScopeRaw: s.outcomeScope,
      outcomeScopeLabel: t(s.outcomeScope),
      cohortLabel: t(s.cohort),
      reportSlug: s.reportSlug,
      primaryRefUrl: s.primaryRefUrl,
      primaryRefLabel: t(s.primaryRefLabel || "公開資料"),
      resultSummaryLabel: t(s.resultSummary),
    };
  });

  const secOut = path.join(OUT_DIR, `secondary-emi-dse-schools-${locale}.json`);
  fs.writeFileSync(secOut, JSON.stringify(secondaryRows), "utf8");

  const kgRows = kgData.schools.map((s) => ({
    scrn: s.scrn,
    sessions: locations.sessions[s.scrn],
    site: t(locations.duplicateSites[s.scrn] || ""),
    otherName: t(locations.nameVariants[s.scrn] || ""),
    districtSlug: s.districtSlug,
    districtLabel: t(s.districtZh),
    nameTc: s.nameTc,
    nameLabel: t(s.nameTc),
    nameEn: s.nameEn,
    k1: s.k1,
    k2: s.k2,
    k3: s.k3,
    asAt: s.asAt,
    profileSlug: s.profileSlug,
  }));

  const kgOut = path.join(OUT_DIR, `kg-vacancy-schools-${locale}.json`);
  fs.writeFileSync(kgOut, JSON.stringify(kgRows), "utf8");
}

console.log(
  JSON.stringify({
    ok: true,
    secondarySchools: secondaryData.schools.length,
    kgSchools: kgData.schools.length,
  }),
);

import { secondaryInterviewGuides } from "@/lib/secondary-interview-guides";
import { primaryNetArticles } from "./blog-clusters";
import posts from "@/content/blog-meta.json";
import districts from "@/content/districts.json";
import chapters from "@/content/generated/directory-report-chapters.json";
import scheme from "@/content/kindergarten-scheme-status-2026-27.json";
import { DIRECTORY_SCHOOLS, type PilotSchool } from "./school-directory-pilot";
import { schoolProfileSummary, reviewedAnnualFee, registeredPhone } from "./school-profile-summary";

const titles = new Map(posts.map(post => [post.slug, post.title]));
const reportNames = new Map(Object.entries(chapters).map(([slug, report]) => [slug, report.name]));
const districtSlugs = new Map(districts.map(district => [district.zh, district.slug]));
const schemeRecords = new Map(Object.entries(scheme.statusBySchoolNumber));

const KNOWN_SCHOOL_ACRONYMS: Record<string, string> = {
  cblmc: "CBLMC",
  mcs: "MCS",
  dgjs: "DGJS",
  spk: "SPK",
  ssgps: "SSGPS",
  tlps: "TLPS",
  rcps: "RCPS",
  lsps: "LSPS",
  spcs: "SPCS",
  hkups: "HKUGAPS",
  dbs: "DBSPD",
  hrgp: "HRGPS",
  scps: "SCPS",
  wyps: "WYPS",
  sjps: "SJPS",
  spccps: "SPCCPS",
  sscps: "SSCPS",
  stcat: "St. Catherine's",
  cckg: "CCKG",
  ssgc: "SSGC",
};

function displayNameWithAcronym(school: PilotSchool) {
  const acronym = school.shortName || KNOWN_SCHOOL_ACRONYMS[school.slug];
  return acronym && !school.name.includes(acronym) ? `${school.name}（${acronym}）` : school.name;
}

export function profileReports(school: PilotSchool) {
  return [...new Set([school.reportSlug, ...(school.relatedReportSlugs || [])])].filter(
    (slug): slug is string => !!slug && reportNames.has(slug)
  );
}

function net(school: PilotSchool) {
  if (school.stage !== "primary" || (school.registryLocations || 1) > 1) return;
  return school.schoolNet?.match(/^(\d{1,2})(?:\s*校[網网])?$/)?.[1];
}

export function directorySearchCopy(school: PilotSchool) {
  const { name, district, stage } = school;
  const summary = schoolProfileSummary(school);
  if (school.profileTitle) return { title: school.profileTitle, description: summary };
  const reports = profileReports(school);
  if (reports.length) {
    const number = school.schoolNumber?.match(/^\d{6}/)?.[0];
    const address = (school.registryLocations || 1) === 1 && /[\u3400-\u9fff]/.test(school.address) && school.address.length <= 42 ? school.address : undefined;
    const phone = school.telephone || registeredPhone(school)?.value;
    const titleName = displayNameWithAcronym(school);
    const network = net(school);
    const rawType = school.schoolType?.replace("私立中學（日校 / 夜校）", "私立中學").replace("直接資助計劃", "直資");
    const cleanType = rawType && !/待核/.test(rawType) ? rawType : undefined;
    const scopePrefix = network ? `${network}校網` : district;
    const typeBadge = cleanType ? `${scopePrefix}${cleanType}` : scopePrefix;
    const reportAngle = stage === "kindergarten" ? "官方檔案與升小報告" : stage === "primary" ? "官方檔案與升中報告" : "官方檔案與收生報告";
    const descParts = [
      network ? `${network}校網` : district,
      cleanType,
      address && address !== district ? `校址${address}` : undefined,
      number && `學校編號${number}`,
      phone && `電話${phone}`,
    ].filter(Boolean);
    return {
      title: `${titleName}｜${typeBadge}・${reportAngle}`,
      description: `${titleName}官方學校檔案：${descParts.join("，")}。查閱教育局登記資料與來源，並直達完整學費、收生及升學深度報告。`,
    };
  }
  if (/校方已公告停辦|停收小一及插班/.test(summary))
    return { title: `${name}｜${district}・停辦及登記資料`, description: summary };
  if (school.registrationStatus?.includes("不代表已確認現行收生"))
    return { title: `${name}｜校址、登記及收生狀況`, description: `${name}登記地址為${school.address}。${school.registrationStatus}；查詢當屆是否收生，可按頁內登記資料聯絡學校。` };
  const network = net(school);
  const type = school.schoolType?.replace("私立中學（日校 / 夜校）", "私立中學");
  const labels = [network ? `${network}校網` : district];
  let description = summary;
  if (type && !/待核/.test(type)) labels.push(type.replace("直接資助計劃", "直資"));
  if (stage === "kindergarten") {
    const record = (school.registryLocations || 1) === 1 ? schemeRecords.get(school.schoolNumber || "") : undefined;
    if (record && record.value !== "unknown" && !/停辦|停收/.test(summary)) {
      const participation = record.value === "yes" ? "列入" : "未列入";
      description = `${summary}${participation}${scheme.academicYear}幼稚園教育計劃名單。`;
      if (record.value === "yes") labels.push(`${scheme.academicYear}教育計劃`);
    }
    const fee = reviewedAnnualFee(school);
    if (fee) labels.push(fee);
    else if (school.curriculumType && school.curriculumType.length <= 10) labels.push(`${school.curriculumType}課程`);
  } else if (school.language && /^(中文|英文|中文及英文|中文（包括：普通話）(?:及英文)?)$/.test(school.language)) {
    const shortLang = school.language === "中文（包括：普通話）及英文"
      ? "中英普"
      : school.language === "中文（包括：普通話）"
        ? "中普"
        : school.language;
    labels.push(shortLang);
  }
  if (!school.profileIntro && stage !== "kindergarten" && (school.registryLocations || 1) === 1 && !/停辦|停收|無開班|停止/.test(summary)) {
    const fee = school.tuition?.replace(/^"|"$/g, "").trim();
    if (fee && !summary.includes(fee) && fee.length <= 56 && /免費|免费|HK\$/.test(fee) && !/待核|未核|估計/.test(fee)) {
      description = `${summary}${fee.replace(/[。；]+$/, "")}。`;
    }
  }
  const focus = stage === "kindergarten" ? "課程與收生" : stage === "primary" ? "小一收生及學校資料" : "收生與學校資料";
  return { title: `${name}｜${labels.join("・")}・${focus}`, description };
}

const candidates = DIRECTORY_SCHOOLS.flatMap(school =>
  profileReports(school).map(slug => ({ school, slug, name: reportNames.get(slug)! }))
);

export function profileReading(school: PilotSchool) {
  const network = net(school);
  const rank = (other: PilotSchool) => other.stage === school.stage && network && net(other) === network ? 0
    : other.stage === school.stage ? 1 : 2;
  const areas = new Set(school.districts?.length ? school.districts : [school.district]);
  const peers = candidates.filter(p => p.school.slug !== school.slug &&
    ((p.school.districts || [p.school.district]).some(d => areas.has(d)) || (network && net(p.school) === network)));
  peers.sort((a, b) => rank(a.school) - rank(b.school));
  const reports: { slug: string; name: string }[] = [];
  for (const peer of peers) {
    if (!reports.some(r => r.slug === peer.slug)) reports.push({ slug: peer.slug, name: peer.name });
    if (reports.length === 4) break;
  }
  return reports;
}

export function profileGuides(school: PilotSchool) {
  const link = (slug: string) => ({ href: `/blog/${slug}`, title: titles.get(slug)! });
  if (school.stage === "kindergarten") return [link("hk-kg-terminology-admissions")];
  if (school.stage === "primary") {
    const number = net(school);
    if (number && primaryNetArticles[number]) return [link(primaryNetArticles[number])];
    if (number) return [{ href: `/tools/p1-school-net#net-${number}`, title: `查看${number}校網官津小學名單` }];
    return [link("hk-p1-admission-guide-2027")];
  }

  const areas = school.districts?.length ? school.districts : [school.district];
  const guides = [...new Set(areas)].flatMap(area => {
    const slug = `${districtSlugs.get(area)}-secondary-net-analysis`;
    return titles.has(slug) ? [link(slug)] : [];
  });
  if (!guides.length) guides.push(link("secondary-central-allocation-guide"));
  const interview = secondaryInterviewGuides[school.slug];
  if (interview) guides.unshift(link(interview));
  return [...guides, link("secondary-discretionary-guide")];
}

import "server-only";
import kg from "@/content/kg-closures-vacancies.json";
import nets from "@/content/p1-nets.json";
import fee from "@/content/primary-fee-history.json";
import secondary from "@/content/secondary-emi-dse-2026.json";
import { partBYears, partBSources } from "@/lib/p1-part-b";
import { primaryNetArticles } from "@/lib/blog-clusters";
import { feeAnchor } from "@/lib/fee-anchor";
import type { PilotSchool } from "@/lib/school-directory-pilot";

export type EvidenceLink = [string, string];
export type Evidence = { title: string; lines: string[]; links: EvidenceLink[] };
// Only the 2027/28 discretionary-stage roster defines membership. An address alone is insufficient.
const schoolNets = new Map(nets.nets.flatMap(n => n.schools.map(s => [s.no, n.net] as const)));
const kgBySlug = Map.groupBy(kg.schools, s => s.profileSlug);
const feeById = Map.groupBy(fee.rows, s => s.id);
const secondaryBySlug = new Map(secondary.schools.map(s => [s.slug, s]));
const vacancy: Record<string, string> = { Y: "有空缺", P: "正處理候補", N: "已額滿" };
const netGuide = new Map(Object.entries(primaryNetArticles).map(([net, slug]) => [slug, net]));

export function netEvidence(net: string): Evidence | undefined {
  const row = partBYears["2025"].find(s => s.net === Number(net));
  const prev = partBYears["2024"].find(s => s.net === Number(net));
  if (!row || !prev || !primaryNetArticles[net]) return;
  const describe = (s: NonNullable<typeof row>) => s.total < 10
    ? s.top + " 人（樣本少於 10 人）"
    : s.top + " 人（" + s.topRate.toFixed(1) + "%）";
  return {
    title: net + " 校網有多少人獲派乙部首三志願？",
    lines: [
      "2025 年，" + net + " 校網經乙部獲派的 " + row.total + " 人中，首三志願有 " + describe(row) +
      "，第四至十志願 " + row.mid + " 人，第十一志願或以後 " + row.late + " 人。",
      "2024 年同網乙部共 " + prev.total + " 人，首三志願有 " + describe(prev) +
      "。教育局按校網合計首三志願，不能據此算出某所小學的首選命中率。",
    ],
    links: [
      ["36 網對照", "/lists/p1-allocation-2025#net-" + net],
      ...partBSources.map(s => [s.year + " 年報附錄五（甲）", s.url + "#page=" + (row.net < 62 ? "33" : "34")] as EvidenceLink),
    ],
  };
}

export const articleNet = (slug: string) => netGuide.get(slug);

export function schoolEvidence(school: Pick<PilotSchool, "stage" | "slug" | "schoolNumber" | "name" | "schoolNet">): Evidence | undefined {
  const { stage, slug, name } = school;
  const schoolNumber = school.schoolNumber?.match(/^\d{6}(?=\s|$)/)?.[0];
  if (stage === "kindergarten") {
    // Each SCRN, including its site suffix, describes one row. A school number can cover two sites.
    const rows = kgBySlug.get(slug);
    if (!rows?.length || rows.some(s => s.scrn.split("-")[0] !== schoolNumber)) return;
    return {
      title: "這個校舍當時哪一級有空缺？",
      lines: [
        ...rows.map(s => "教育局 2026/27 學年空缺表（" + s.asAt + "）列出，" + s.nameTc + "（" + s.scrn + "）K1 " + vacancy[s.k1] + "、K2 " + vacancy[s.k2] + "、K3 " + vacancy[s.k3] + "。"),
        "這是當日紀錄。想插班，請向校舍確認班別和入學月份。申請 2027/28 學年的家庭要另查新一屆名單。",
      ],
      links: [
        ["教育局原表（CSV）", kg.meta.sources.vacancy_2026_27.url],
        ["同區空缺分佈", "/lists/kg-closures-vacancies#districts"],
        ["K1 候補與轉校", "/blog/kg-waitlist-transfer-guide"],
      ],
    };
  }
  if (stage === "secondary") {
    const s = secondaryBySlug.get(slug);
    if (!s) return;
    const math = s.moiTier === "emi" ? "把數學列在英文授課科目中，適用年級及班別要另查" : s.moiTier === "mix"
      ? "只在按班組安排一欄列出數學的語言調整，選校時要問清分班條件"
      : "英文授課和按班組安排兩欄都未列數學";
    const lines = [name + "在《中學概覽》2026/27 版的 2027/28 初中擬開科目中，" + math + "。"];
    const note = s.enSubjects.match(/數學科?〔?[*＊]?（[^）]{1,35}）/u)?.[0];
    if (note) lines.push("英文授課欄列明「" + note + "」。");
    if (s.mixNote.includes("數學") && s.mixNote.length <= 110) lines.push("校方在班組欄寫明「" + s.mixNote + "」。");
    const links: EvidenceLink[] = [["中學概覽", secondary.meta.sources[0].url], ["核對學年和班組", "/lists/secondary-emi-dse-2026#math-plans"]];
    if (s.primaryRefUrl && s.cohort && s.outcomeScope !== "尚待補證") {
      const limit = s.outcomeScope === "學士入讀人數或比例" ? "比較前要核對分母是全屆畢業生還是其中一組學生。"
        : s.outcomeScope === "取錄或升學意向" ? "獲錄或有意入讀，不代表最後已入讀學士課程。"
        : "單靠這項資料不能推算全屆入讀學士課程的比例。";
      lines.push("港學薈把" + name + "的資料（" + s.cohort + "）歸入「" + s.outcomeScope + "」。" + limit);
      links.push(["校方原文", s.primaryRefUrl], ["查升學數字和分母", "/lists/" + s.districtSlug + "-secondary-dse-english#s" + s.id]);
    } else {
      lines.push("這次未能核實同屆學士入讀比例。可向學校索取全屆人數和實際入讀學士課程的人數。");
    }
    links.push(["18 區中學比較", "/lists/secondary-emi-dse-2026#districts"]);
    return { title: "初中數學用甚麼語言教？升學數字怎樣看？", lines, links };
  }
  if (stage !== "primary") return;
  const rows = feeById.get(schoolNumber || "");
  if (rows) {
    const links: EvidenceLink[] = [];
    const lines = rows.map(r => {
      const [amount, basis, source] = r.cells[4];
      const title = name + (r.unit ? "（" + r.unit + "）" : "");
      const label = rows.length > 1 ? r.unit : "";
      links.push([label + "歷年學費", "/lists/primary-fee-changes#" + feeAnchor(r)]);
      if (!basis || basis === "現行價" || typeof amount !== "number") {
        return title + "未能確認 2026/27 小一全年學費，請向校方索取適用學年的收費證明書。";
      }
      if (source) links.push([label + "收費出處", String(source)]);
      const change = r.changes[3];
      const delta = change && !change.reference && typeof change.delta === "number"
        ? change.delta === 0 ? "與上一學年小一相同。" : "較上一學年小一" + (change.delta > 0 ? "增加" : "減少") + Math.abs(change.delta).toLocaleString("en-US") + " 港元。"
        : "上一學年缺少同口徑的核實金額，暫不計算升幅。";
      return title + " 2026/27 小一全年學費為 " + amount.toLocaleString("en-US") + " 港元。" + delta;
    });
    return { title: "小一學費比去年多多少？", lines, links };
  }
  const net = schoolNets.get(schoolNumber ?? "");
  if (!net) return;
  const entry = netEvidence(net);
  if (!entry) return;
  entry.lines.unshift(name + "在教育局 2027/28 小一自行分配學位名冊屬 " + net + " 網。下列是該網過往統一派位的結果。");
  entry.links.unshift([net + " 網填表例子", "/blog/" + primaryNetArticles[net]], ["2027/28 小一名冊", nets.meta.source_url]);
  return entry;
}

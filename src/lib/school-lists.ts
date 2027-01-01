import primary from "@/content/selection-primary.json";
import secondary from "@/content/selection-secondary.json";
import kindergartens from "@/content/selection-kg.json";
import pairs from "@/content/selection-pairs.json";
import districts from "@/content/districts.json";
import history from "@/content/p1-allocation-history.json";
import nets from "@/content/p1-nets.json";

export type PS = (typeof primary)[number];
export type SS = (typeof secondary)[number];
export type KG = (typeof kindergartens)[number];
export const ssp = "https://www.chsc.hk/ssp2026/";
export const psp = "https://www.chsc.hk/datagovhk/psp_2026_tc.csv";
export const edb = nets.meta.source_url;
export const schools = new Map(primary.map((p) => [p.id, p]));
export const schoolPairs = pairs.map(({ slug, a, b }) => {
  const left = schools.get(a)!;
  const right = schools.get(b)!;
  return { slug, left, right, title: left.name + " vs " + right.name, net: left.net };
});
export const pairPath = (slug: string) => "/compare/" + slug;
export const listPath = (slug: string) => "/lists/" + slug;
export function outcome(net: string) {
  const entry = history.netResultsByYear["2025"].find((r) => r.net === Number(net))!;
  const { homeNetTop3: top, homeNet4to10: mid, homeNetBeyond10: late } = entry;
  const total = top + mid + late;
  return { net, top, mid, late, total, pct: total ? ((100 * top) / total).toFixed(1) : "" };
}
export const netHistory = nets.nets.map((n) => outcome(n.net));
export const historySource = history.meta.sources.find((r) => r.year === 2025)!.url;

type Section = "全港" | "小一校網" | "幼稚園" | "小學" | "中學";
export interface Group {
  slug: string;
  title: string;
  section: Section;
  intro: string;
  note: string;
  district?: string;
  mathGuide?: { url: string; counts: string; example: string; overlap: number };
  net?: string;
  ps?: PS[];
  ss?: SS[];
  kg?: KG[];
}
export const lists: Group[] = [];
const count = (rows: PS[], field: string) => rows.filter((p) => p.route.includes(field + "：")).length;
export const assessment = (s: PS, i = 0) => s.assess[i] + "次測驗、" + s.assess[i + 1] + "次考試";
export const math = (s: SS) => s.en.includes("數學");
export const divided = (s: SS) => s.mix.includes("數學");

const mathsExamples: Record<string, string> = {
  "九龍城區": "聖公會蔡功譜中學在英文欄列中一及中二數學，中文欄也有數學。查中一班別時，不宜假定中三會沿用同一安排。",
  "灣仔區": "香港鄧鏡波書院的中一、中二數學列在英文欄，中三另列班組欄。班組欄共6校，扣除這所已在英文欄計過的學校，另有5校。",
  "中西區": "聖士提反堂中學在班組欄列明，部分組別用英語教數學和綜合科學。若孩子想讀英文數學，先問兩科是否各自編組。",
  "深水埗區": "惠僑英文中學、東華三院張明添中學和聖公會聖馬利亞堂莫慶堯中學只在班組或校本欄列出數學，須再查分班條件。",
};

function addSecondary(prefix: string, district: string, subset = false) {
  const local = secondary.filter((s) => !district || s.district === district);
  const ss = subset ? local.filter((s) => math(s) || divided(s)) : local;
  const outcomes = ss.filter((s) => s.exam).length;
  const name = district || "全港";
  const en = ss.filter(math).length,
    mix = ss.filter(divided).length;
  const overlap = ss.filter(s => math(s) && divided(s)).length;
  const union = en + mix - overlap;
  const counts = `《中學概覽》2027/28初中擬開科目中，${name}${local.length}校有${en}校在英文欄列數學，${mix - overlap}校只在班組或校本欄列數學，${local.length - union}校兩欄均未列。`;
  const mathGuide = mathsExamples[district] ? {
    counts, overlap, example: mathsExamples[district],
    url: "/blog/" + prefix + "secondary-dse-english-medium#math-groups",
  } : undefined;
  lists.push({
    section: district ? "中學" : "全港",
    district,
    mathGuide,
    ss,
    slug: prefix + (subset ? "secondary-maths" : "secondary-dse-english"),
    title:
      name + (subset ? "初中數學授課語言｜英文授課與按班安排" : "中學名單｜初中授課語言、DSE成績與升學去向"),
    intro: mathGuide
      ? counts + (subset ? `下表列出前兩組共${union}校，按校名去重。` : `全區有${outcomes}校附公開試或升學記錄。另列2026/27中一班數。`)
      : subset
      ? `在${name}${local.length}所概覽學校中，${en}所把數學列於英文授課欄，${mix}所列於按班別、組別或校本安排欄。兩欄都列的學校只顯示一次，共${ss.length}所。`
      : `按2026/27《中學概覽》整理${name}${ss.length}所學校的中一班數、下一學年初中擬用的授課語言，另有${outcomes}所附公開試或升學資料核對記錄。`,
    note: subset
      ? "先對照括號內的適用年級。孩子升中一，若數學只在中二轉用英文，現階段要問的是中一用哪一版課本、哪種語言出卷，以及何時能轉組。"
      : "先看數學、科學和地理各用哪種語言。只列英文科不能推斷其他科也用英文。比較升學時，先分清達標、獲錄和已註冊，並核對分母是考生、申請人還是全體畢業生。",
  });
}
addSecondary("", "");
for (const [slug, key, note] of [
  [
    "through-train",
    "一條龍",
    "逐校看中學部是否另有選科或分班條件。若打算另報中學，先問校方何時須決定是否保留原有銜接安排。",
  ],
  ["feeder", "直屬", "先看中學收男生、女生還是男女兼收，再向小學索取最近一屆合資格、填報和實際入讀的人數。"],
  [
    "nominated",
    "聯繫",
    "一所小學可列多所聯繫中學。逐間確認當屆保留學額、填報次序及合資格組別，不能把聯繫校數當成可選的保證學位數。",
  ],
] as const) {
  const ps = primary.filter((s) => s.route.includes(key + "："));
  lists.push({
    slug: "primary-" + slug,
    section: "全港",
    title: "全港" + key + "小學名單及對應中學",
    ps,
    intro: `《小學概覽2026》有${ps.length}所小學在「${key}中學」欄列出校名。以下按小學計數，兩所小學銜接同一所中學會各列一行。`,
    note,
  });
}
for (const [type, id] of [
  ["直資", "dss"],
  ["私立", "private"],
]) {
  const ps = primary.filter((p) => p.kind === type).sort((a, b) => a.amount - b.amount);
  lists.push({
    slug: "primary-" + id + "-fees",
    title: "全港" + type + "小學學費與升中關係",
    section: "全港",
    ps,
    intro: `《小學概覽2026》收錄${ps.length}所${type}小學。按教育局收費證明書的小一全年金額由低至高排列。表內列本地生一般課程，其他年級、學部及非本地生另查原件。`,
    note: "2026年12月15日核對。證明書的生效日可以早於本學年。若概覽金額不同，請先分清適用年級及學部。2027/28新生應再查更新的收費證明書，並另計膳食及交通。",
  });
}
lists.push({
  slug: "primary-english",
  section: "全港",
  title: "全港英文教學小學名單｜按《小學概覽》篩選",
  ps: primary.filter((p) => p.lang === "英文"),
  intro: "只列教學語言一欄填「英文」的小學。中英文並列的學校不計入這張表。",
  note: "若想銜接英語中學，請學校展示高小數學應用題和科學報告樣本。語言欄無法反映孩子每星期用英文寫作的份量。",
});
for (const { net } of nets.nets) {
  const ps = primary.filter((p) => p.net === net);
  const { total, top, pct, mid, late } = outcome(net);
  lists.push({
    slug: "primary-net-" + net,
    title: net + "校網官津小學比較｜測考、上課時間及升中關係",
    section: "小一校網",
    net,
    ps,
    intro: `按2027年度自行分配學位名冊，${net}網有${ps.length}所官津小學。${count(ps, "一條龍")}所列一條龍中學，${count(ps, "直屬")}所列直屬中學，${count(ps, "聯繫")}所列聯繫中學。`,
    note: total
      ? `2025年本網在乙部獲派的${total}人中，${top}人獲首三志願（${pct}%），${mid}人獲第四至第十志願，${late}人獲第十一或以後志願。這組往績涵蓋全網，不能換算成某校首選成功率。`
      : "未有可計算的乙部人數。請以當屆統一派位名冊為準。",
  });
}
for (const { slug, zh } of districts) {
  addSecondary(slug + "-", zh);
  addSecondary(slug + "-", zh, true);
  const local = primary.filter((p) => p.district === zh);
  const ps = local.filter((p) => p.assess[0] === "0" && p.assess[1] === "0");
  const bus = local.filter((p) => p.vehicle);
  lists.push(
    {
      slug: slug + "-primary-assessment",
      district: zh,
      title: zh + "小一不設全科測考的小學",
      section: "小學",
      ps,
      intro: `${zh}${local.length}所概覽小學中，${ps.length}所把一年級全年全科測驗和考試次數都填作零。可一併看二至六年級的轉變。`,
      note: "小一沒有全科測考，仍可能有默書、單元評估或日常課業。看小二的全年次數，再問老師第一次限時作答在何時。",
    },
    {
      slug: slug + "-primary-transport",
      district: zh,
      title: zh + "有校車或保姆車的小學及上放學時間",
      section: "小學",
      ps: bus,
      intro: `${zh}${local.length}所概覽小學中，${bus.length}所列有校車或保姆車。以下只列有其中一項服務的學校。`,
      note: "先用上學時間倒推最遲出門時間，再問車隊上車站點、頭站到校需時和課後活動有沒有尾班車。概覽沒有逐條線的空位。",
    },
  );
  const campuses = kindergartens.filter((k) => k.district === zh);
  for (const day of [false, true]) {
    const kg = campuses.filter((k) => (day ? k.day : k.free));
    lists.push({
      slug: slug + (day ? "-kg-full-day" : "-kg-free-half-day"),
      section: "幼稚園",
      district: zh,
      kg,
      title: zh + (day ? "全日班幼稚園K1學費表" : "半日班K1免學費幼稚園名單"),
      intro: `2026/27學年，${zh}有${kg.length}個校址符合本表條件。按校址計，${day ? "列出全日班全年學費及期數，並標明是否已扣資助。" : "只計概覽在上午或下午K1欄明列免費的班別。"}`,
      note: "資料取自2026年10月26日的幼稚園概覽核對記錄。排除收費與開班資料有衝突、校址跨區未能拆分或金額未定的記錄。學費不含膳食、書簿、校服和交通，開班及空缺另向校舍確認。",
    });
  }
}
export const listBySlug = new Map(lists.map((l) => [l.slug, l]));
export const listPaths = [
  "/lists",
  "/lists/primary-pairs",
  "/lists/p1-allocation-2025",
  "/lists/primary-fee-changes",
  "/lists/kg-closures-vacancies",
  "/lists/secondary-emi-dse-2026",
  ...lists.map((s) => listPath(s.slug)),
  ...schoolPairs.map((s) => pairPath(s.slug)),
];

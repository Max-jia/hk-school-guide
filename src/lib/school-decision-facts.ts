// A report and school profile share an identity only after verifying the campus.
export const schoolDecisionFacts = [
  {
    number: "324680",
    name: "九龍靈糧堂幼稚園",
    report: "kowloon-ling-liang-church-kg",
    campus: "嘉林邊道三樓 · 上午或下午半日 K1–K3",
    fee: "2026/27 半日 K1–K3：扣減政府資助後免費",
    feeSource: "https://applications.edb.gov.hk/schoolsearch/schoolfee/324680.pdf",
    admission: "報讀或插班前，向三樓校務處確認當屆班別和空缺。",
    advice: "適合能安排半日接送、重視遊戲與自理的家庭。若目標是某所指定小學，先向園方問近屆實際入讀情況。",
    pathway: "有小一模擬活動及畢業班家長會。近屆實際入讀小學及優先取錄安排待核。",
    profile: "/schools/kindergarten/kowloon-ling-liang-church-kindergarten-324680",
  },
  {
    number: "315907",
    name: "基督教中心幼稚園",
    report: "ccc",
    language: "英語、普通話及廣東話（教育局 2026/27 概覽）",
    campus: "九龍塘窩打老道 103 號 · 上午或下午半日 K1–K3",
    fee: "2026/27 半日 K1–K3：扣減政府資助後免費。PN 收費另計，請向校方確認當屆費用。",
    feeSource: "https://kgp2026.kindergartenprofile.com/school/?schid=3159070001",
    admission: "K1 和 PN 分開查詢。2027/28 申請及面見安排請向九龍塘校舍確認。",
    advice: "若看重三語環境，訪校時問清孩子每天在哪些活動中會用到英語和普通話。需要 PN 照顧的家庭，先核對班別及收費。",
    pathway: "有小一體驗活動。近屆實際入讀小學及優先取錄安排待核。",
  },
] as const;

type SchoolDecisionFacts = (typeof schoolDecisionFacts)[number];

export function schoolDecisionForReport(slug?: string): SchoolDecisionFacts | undefined {
  return schoolDecisionFacts.find((school) => school.report === slug);
}

export function schoolDecisionForProfile(path?: string): SchoolDecisionFacts | undefined {
  const number = path?.match(/^\/(?:cn\/)?schools\/kindergarten\/[^/?#]+-(\d{6})\/?$/)?.[1];
  return schoolDecisionFacts.find((school) => school.number === number);
}

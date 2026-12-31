import "server-only";
import secondary from "@/content/secondary-emi-dse-2026.json";
import { articleNet, netEvidence, type Evidence, type EvidenceLink } from "./school-evidence";

const featured: Record<string, [string, string]> = {
  "k1-multiple-offers-family-choice-2027": ["收到兩份K1取錄，可以繼續等第三所嗎？","可以繼續等，但要先問第三所，別校註冊後是否仍保留候補資格。若兩所都參加幼稚園教育計劃，2027年1月7至9日只能選一所註冊。涉及非計劃園，按校舍查有沒有參加「一人不佔多位」，再核對取錄信上的期限。"],
  "kg-interview-results-waitlist-registration": ["K1統一註冊後，收到補錄還能轉校嗎？","可以。參加幼稚園教育計劃的學校在2027年1月7至9日統一註冊，非計劃園要查校舍參與了哪幾項安排。先確認新校正式取錄、班別和期限。兩校都用電子註冊文件的話，先到原校掃碼取消，再到新校註冊。只接到查詢意願的電話，先別退位。"],
  "p1-missed-application-deadline-2027": ["2027年小一補申請最遲哪一天？","從未遞交官津小一入學申請，須在2027年1月22日或之前經小一入學電子平台或向教育局交表。之後還要辦選校。已交表但自行落選的家庭，直接跟進選校通知。"],
  "p1-discretionary-results-2027": ["自行落選要不要重報小一？","已申請但未獲自行分配學位，毋須再交入學申請。仍符合資格的家庭，2027年1月18至24日可網上選校，或於1月23、24日其中一天到指定中心辦理。到1月18日還未收到通知書，請聯絡教育局學位分配組。"],
  "p1-central-allocation-form-2027": ["統一派位只填三所小學，夠嗎？","甲部最多三所。乙部應按意願盡量填上名單內的選擇。以沙田91網為例，2025年經乙部獲派的944人中，265人未獲派首三。這個數字不能用來估計某一所學校的首選成功率。"],
  "learning-habitat-k1-results-2027-28": ["錯過學之園 K1 查榜，還能上網補查嗎？","學之園 2027/28 K1 網上查榜已於 2026 年 12 月 18 日下午 1 時截止。校方不設逾期查閱，獲錄者另收通知，結果以註冊信為準。未收到信，請用申請編號向校方查詢，不能單憑沒收到信判斷是否候補。"],
  "st-pauls-kg-interview-guide": ["聖保祿幼稚園 K1 面試後，去哪裏收消息？","銅鑼灣聖保祿幼稚園 2027/28 K1 申請須知提醒家長留意登記電郵。可搜尋 admissions@spk.edu.hk 並檢查垃圾郵件。公開流程沒有列明放榜日，請以園方的取錄結果通知為準。"],
  "good-hope-kg-interview-guide": ["德望寫着「截止接受報名」，代表已放榜嗎？","德望幼稚園部 2027/28 K1 招生頁只確認已截止報名，未列出放榜日。已面試的家庭可查看個別通知，或致電幼稚園部 2320 2269 查詢。"],
  "ling-liang-campus-comparison": ["同在荔枝角的兩所秀德，如何核對校舍？","香港靈糧堂秀德幼稚園的學校編號是 596787，二校是 601861。兩校地址相近，核對錄取信時請看校名、班別和時段。下文把兩校的升小去向合計，不能拆成各自的升小比例。"],
  "wah-yan-college-hong-kong-s1-interview-2027": ["香港華仁的中一面試是哪一天？","香港華仁書院（灣仔）2027/28 中一面試暫定於2027年3月13日。校方收生政策中英文版都列出這一天，申請程序只寫3月上旬。獲邀學生請以校方電話和電郵通知為準。個人及小組面試共佔最終評分50%。"],
};

const schoolSources: Record<string, EvidenceLink[]> = {
  "k1-multiple-offers-family-choice-2027": [
    ["教育局當屆收生安排","https://www.edb.gov.hk/tc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/2728_admission_arrangements.html"],
    ["兩校怎樣辦轉校","/blog/kg-interview-results-waitlist-registration#transfer"],
  ],
  "kg-interview-results-waitlist-registration": [
    ["教育局轉校指引（附錄一）","https://www.edb.gov.hk/attachment/tc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/202728%20K1%20Admission%20Arrangements/EDBCM80_2026_TC.pdf#page=7"],
    ["兩份取錄怎樣選","/blog/k1-multiple-offers-family-choice-2027#two-offers"],
  ],
  "p1-missed-application-deadline-2027": [
    ["教育局補申請期限","https://www.edb.gov.hk/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/"],
    ["小一入學電子平台","https://epoa.edb.gov.hk/"],
  ],
  "p1-discretionary-results-2027": [
    ["教育局選校日程","https://www.info.gov.hk/gia/general/202611/20/P2026112000269.htm"],
    ["沒交過表怎樣補申請","/blog/p1-missed-application-deadline-2027#check-application"],
  ],
  "st-pauls-kg-interview-guide": [
    ["聖保祿 K1 申請須知","https://www.spk.edu.hk/w2/public/admission.php?id=8"],
    ["校方收生流程圖","https://www.spk.edu.hk/media/image/page/item/admission_procedure_chi.png"],
  ],
  "learning-habitat-k1-results-2027-28": [
    ["學之園招生安排","https://www.learninghabitat.org/zh-hk/admission/online-application"],
    ["查詢註冊信","https://www.learninghabitat.org/zh-hk/about-us/contact-us"],
  ],
  "good-hope-kg-interview-guide": [
    ["德望幼稚園部招生公告","https://www3.ghs.edu.hk/admission/"],
    ["幼稚園部聯絡資料","https://www3.ghs.edu.hk/contact/"],
  ],
  "ling-liang-campus-comparison": [
    ["秀德一校概覽","https://kgp2026.kindergartenprofile.com/school/?schid=5967870001"],
    ["秀德二校概覽","https://kgp2026.kindergartenprofile.com/school/?schid=6018610001"],
  ],
  "wah-yan-college-hong-kong-s1-interview-2027": [
    ["香港華仁入學政策（暫定日期）","https://web.wahyan.edu.hk/wp-content/uploads/2026/11/2027_F1DP_AdmissionPolicy.pdf#page=2"],
    ["申請程序（通知安排）","https://web.wahyan.edu.hk/wp-content/uploads/2026/11/2027_F1DP_ApplicationProcedure.pdf"],
  ],
  "stcat-interview": [["國際英文取錄安排","https://admission.ekinder.com.hk/stcikg"]],
  "p1-central-allocation-form-2027": [["91網兩年結果","/lists/p1-allocation-2025#net-91"],["教育局乙部填表指引","https://www.edb.gov.hk/attachment/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/POApptPARENTS.pdf#page=27"],["教育局小一入學常見問題","https://www.edb.gov.hk/attachment/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/FAQ_TC.pdf"]],
  "hk-p1-admission-guide-2027": [["教育局小一補申請及選校安排","https://www.edb.gov.hk/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/index.html"]],
};

export function articleEvidence(slug: string, lead: string): Evidence | undefined {
  const net = articleNet(slug);
  if (net) return netEvidence(net);
  const d = secondary.districts.find(row => row.districtArticleSlug === slug);
  if (d) {
    return {
      title: d.zh + "有多少所中學擬用英文教數學？",
      lines: [
        "港學薈按《中學概覽》2026/27 版的 2027/28 初中擬開科目統計，" + d.zh + "納入 " + d.total + " 所中學，其中 " + d.emiMath + " 所列數學為英文授課科目，另有 " + d.mixMath + " 所按班別或組別安排。個別學校只限部分年級，請再問清楚孩子入讀哪一班。",
        "另查各校升學資料，" + d.degreeEnrolled + " 所披露學士實際入讀人數或比例。這個數字反映資料披露情況，各校的畢業年份和統計分母要分開看。",
      ],
      links: [["中學概覽",secondary.meta.sources[0].url],["18 區統計方法和對照表","/lists/secondary-emi-dse-2026#districts"]],
    };
  }
  const links = schoolSources[slug];
  if (!links) return;
  const [title, answer] = featured[slug] ?? ["家長先看", lead];
  return {title, lines: [answer], links: [...links]};
}

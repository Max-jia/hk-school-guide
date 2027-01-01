import "server-only";
import secondary from "@/content/secondary-emi-dse-2026.json";
import { articleNet, netEvidence, type Evidence, type EvidenceLink } from "./school-evidence";

const featured: Record<string, [string, string]> = {
  "net40-ranking": ["深水埗40網有多少人獲派乙部第十一志願或以後？", "深水埗40網2025年有117人獲派乙部第十一志願或以後，佔1,074人的10.9%。2024年有180人，佔1,150人的15.7%。兩屆都只計經乙部獲派的兒童。"],
  "primary-net-31-analysis": ["31網和41網，哪邊獲派乙部首三志願的比例較高？", "2025年31網298/382（78.0%）、41網434/524（82.8%）獲派乙部首三志願。若改看第十一或以後，31網佔6.0%，低於41網的7.6%。分母都是各網當年經乙部獲派的人數。"],
  "primary-net-12-analysis": ["灣仔12網近兩屆有多少人獲派乙部首三志願？", "2025年灣仔12網獲派乙部首三志願有418/557（75.0%），2024年有386/499（77.4%）。乙部共多了58人，獲派首三的人數上升，比例卻下降。"],
  "primary-net-34-analysis": ["34網乙部第四至第十志願有多少人？", "2025年34網經乙部獲派的796人中，157人獲派第四至第十志願（19.7%）。另有163人獲派第十一或以後。兩組合共320人未獲首三。"],
  "primary-net-62-analysis": ["荃灣62網有多少人沒獲派乙部首三志願？", "2025年荃灣62網乙部823人中，234人未獲首三（28.4%）。分開看，132人獲派第四至第十志願，102人獲派第十一或以後。"],
  "primary-net-95-analysis": ["西貢95網兩屆乙部派位，哪一段變化最大？", "西貢95網乙部首三由2024年741/920（80.5%）降至2025年721/1,065（67.7%）。第四至第十志願人數從116增至220，第十一或以後從63增至124。"],
  "kowloon-city-secondary-dse-english-medium": ["九龍城有多少所中學擬用英文教初中數學？", "《中學概覽》2027/28擬開科目中，九龍城35校有21校在初中英文欄列出數學，10校只在班組或校本欄列出，4校兩欄均未列。聖公會蔡功譜中學的英文欄只寫中一、中二數學。"],
  "wan-chai-secondary-dse-english-medium": ["灣仔為何有10校列英文數學、6校列班組，合計卻只有15校？", "灣仔區16校的2027/28初中擬開科目中，香港鄧鏡波書院把中一、中二數學列在英文欄，中三數學列在班組欄。兩欄合計時，同一所學校只計一次。"],
  "central-western-secondary-dse-english-medium": ["中西區11所中學都列了數學，是否全級用英文？", "中西區11校的2027/28初中擬開科目中，9校在英文欄列數學。聖士提反堂中學和樂善堂梁銶琚書院只在班組或校本欄列數學，入學前要再問分組條件。"],
  "kg-waitlist-transfer-guide": ["已經註冊，還可以等候補、轉校嗎？", "先問候補學校是否保留申請。若兩所都是計劃園，新校正式補錄並確認期限後，先回原校取消註冊，再到新校註冊。電子文件要由原校掃碼，仍有效的舊版紙本要先取回。只接到查詢意願的電話，先保留原位。"],
  "k1-late-application-2027-28": ["空缺表的P代表還能報名嗎？", "P表示校方正在處理候補申請，是否仍收新表要問該校舍。2026年11月3日的空缺表供2026/27學年插班參考。若孩子2027年9月才入K1，教育局預計2027年1月底公布該學年的空缺資訊。"],
  "secondary-language-guide": ["《中學概覽》英文欄有數學，代表全級用英文嗎？", "不能這樣推斷。港學薈核對439校的2027/28初中擬開科目，227校在英文欄列出數學，當中12校也在班組欄列出數學。皇仁舊生會中學便把中一、中二列在英文欄，中三另列班組欄。"],
  "secondary-central-allocation-guide": ["搬家後，升中跨網最遲何時交表？", "2027年入中一，教育局簡章要求有實際需要的家庭在2月底前經小學申請。電子平台指南列首批為2026年12月3日至2027年1月4日，最後一批為1月25日至3月1日。小學要核對住址文件，請先問校內收件日。"],
  "hk-school-net-diy-analysis": ["小一和升中派位，都看新住址嗎？", "小一乙部按孩子在香港唯一或主要的居所劃網，升中乙部原則上按就讀小學所在區。搬家後若要改網，小一家長聯絡教育局學位分配組，小六家長則經小學申請跨網，等候審批。"],
  "p1-scoring-guide": ["自行落選，要在2027年1月22日前補申請嗎？", "已交小一入學申請但自行落選，不用重報。2027年1月18至24日可網上選校，也可在1月23或24日到指定中心選校。1月22日的補申請期限適用於從未交表的家庭。"],
  "hong-kong-primary-school-fees-2026-27": ["升班後多交學費，學校加了多少？", "先比較同一校部、同一年級的全年學費。優才小三在2025/26和2026/27都收37,510港元，沒有加價。孩子從小二升小三卻要多付2,200港元，差額來自年級收費。"],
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
  "kg-waitlist-transfer-guide": [["教育局註冊文件問答", "https://www.edb.gov.hk/attachment/sc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/202728%20K1%20Admission%20Arrangements/FAQ%202027_28_SC.pdf"], ["逐校查非計劃園", "https://www.edb.gov.hk/attachment/tc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/202728%20K1%20Admission%20Arrangements/2027-28%20K1%20Admission%20Arrangements%20-%20list%20of%20local%20non-scheme%20KGs_TC.pdf"], ["取消註冊與退費", "https://www.edb.gov.hk/attachment/tc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/202728%20K1%20Admission%20Arrangements/EDBCM80_2026_TC.pdf#page=7"]],
  "k1-late-application-2027-28": [["教育局空缺表代碼", "https://data.gov.hk/tc-data/dataset/hk-edb-freekg-k1-k3-vacancy-information/resource/6f9f12a5-76cc-44b5-9bf1-722b2bf323bd"], ["新學年發放時間", "https://www.edb.gov.hk/attachment/tc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/202728%20K1%20Admission%20Arrangements/EDBCM80_2026_TC.pdf#page=5"], ["灣仔與九龍城對照", "/lists/kg-closures-vacancies#wan-chai-kowloon-city"]],
  "secondary-language-guide": [["《中學概覽》原表（ZIP）", "https://app.data.gov.hk/v1/historical-archive/get-file?url=https%3A%2F%2Fwww.chsc.hk%2Fdatagovhk%2Fssp_2026_2027_tc.csv&time=20261224"], ["439校授課語言", "/lists/secondary-emi-dse-2026#math-plans"], ["深水埗3校分班", "/blog/sham-shui-po-secondary-dse-english-medium#math-groups"]],
  "secondary-central-allocation-guide": [["教育局升中簡章", "https://www.edb.gov.hk/attachment/tc/edu-system/primary-secondary/spa-systems/secondary-spa/general-info/SSPA_2027_leaflet_TC.pdf#page=3"], ["電子平台家長指南", "https://www.edb.gov.hk/attachment/tc/edu-system/primary-secondary/spa-systems/secondary-spa/general-info/Guide_2_Application_Cross-Net%20Allocation_CH.pdf"], ["兩批日期和文件", "/blog/secondary-central-allocation-guide#cross-net"]],
  "hk-school-net-diy-analysis": [["小一住址問答", "https://www.edb.gov.hk/attachment/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/FAQ_TC.pdf#page=3"], ["教育局升中簡報", "https://www.edb.gov.hk/attachment/tc/edu-system/primary-secondary/spa-systems/secondary-spa/general-info/PPT_SSPA2027_TC.pdf#page=77"], ["升中跨網時間", "/blog/secondary-central-allocation-guide#cross-net"]],
  "p1-scoring-guide": [["教育局小一入學安排", "https://www.edb.gov.hk/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/"], ["教育局公布的選校日期", "https://www.info.gov.hk/gia/general/202611/20/P2026112000269.htm"], ["計分與首選機會", "/blog/p1-scoring-guide#odds"]],
  "hong-kong-primary-school-fees-2026-27": [["教育局2025/26直資表（CSV）", "https://app.data.gov.hk/v1/historical-archive/get-file?url=https%3A%2F%2Fwww.edb.gov.hk%2Fattachment%2Fdatagovhk%2FDSS_School_Fee_TC.csv&time=20251119-1040"], ["優才收費證明書", "https://applications.edb.gov.hk/schoolsearch/schoolfee/543292.pdf"], ["逐級計算示例", "/lists/primary-fee-changes#grade-change"]],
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
  if (net) {
    const row = netEvidence(net);
    const focus = featured[slug];
    if (!row || !focus) return row;
    return { title: focus[0], lines: [focus[1]], links: [...row.links, ["兩年各段人數", "/blog/" + slug + "#part-b"]] };
  }
  const d = secondary.districts.find(row => row.districtArticleSlug === slug);
  if (d && featured[slug]) {
    const [title, answer] = featured[slug];
    return {
      title, lines: [answer],
      links: [
        ["分年級查兩校例子", "/blog/" + slug + "#math-groups"],
        ["原表及欄目（ZIP）", secondary.meta.sources[1].url],
        [d.zh + "逐校名單", "/lists/" + d.slug + "-secondary-dse-english"],
      ],
    };
  }
  if (d && slug === "sham-shui-po-secondary-dse-english-medium") {
    return {
      title: "深水埗哪幾所中學要先查數學分班？",
      lines: [
        `按《中學概覽》2027/28初中擬開科目，深水埗${d.total}校中，${d.emiMath}校在英文欄列出數學。另有${d.mixMath}校只在班組欄列出數學，分別是惠僑英文中學、東華三院張明添中學和聖公會聖馬利亞堂莫慶堯中學。下文另選8校比較DSE和畢業去向。`,
      ],
      links: [["三校分班及校方原件", "/blog/sham-shui-po-secondary-dse-english-medium#math-groups"], ["政府存檔原表（ZIP）", secondary.meta.sources[1].url], ["18區統計", "/lists/secondary-emi-dse-2026#districts"]],
    };
  }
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

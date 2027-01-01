// Only reuse complete text. Dates, denominators and caveats belong to the answer.
import faqReferences from "@/content/blog-faq-references.json";
import type { BlogPost } from "./blog";
import type { ParentQuestion } from "@/components/ParentFaq";

function text(html: string) {
  return html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, " ").trim();
}

export function questionsInBody(html: string, items: ParentQuestion[]) {
  const visible = text(html);
  return items.filter(({question, answer}) => visible.includes(question) && visible.includes(answer));
}

function append(items: ParentQuestion[], question: string, answer: string) {
  if (answer && !items.some(item => item.question === question || item.answer === answer)) items.push({ question, answer });
}

function tableRows(body: string) {
  return [...body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(row =>
    [...row[1].matchAll(/<(td|th)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(cell => text(cell[2])));
}

// Row descriptions retain column names when different years, programmes or schools
// share a table. A horizontal comparison must never read like one school's results.
function reviewTables(html: string, topics: [RegExp, string][], items: ParentQuestion[]) {
  const tables = [...html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/gi)].map(match => ({
    rows: tableRows(match[0]), header: /<tr\b[^>]*>\s*<th\b/i.test(match[0]) && !/<td\b/i.test(match[0].match(/<tr\b[^>]*>[\s\S]*?<\/tr>/i)?.[0] || "")
  }));
  for (const [label, question] of topics) {
    for (const {rows, header} of tables) {
      const row = rows.slice(header ? 1 : 0).find(([key,value]) => key && label.test(key) && value && value.length < 225 && !items.some(q => q.answer.includes(value)));
      if (!row || row.length > 5 || (row.length > 2 && (!header || row.length !== rows[0].length))) continue;
      const details = row.slice(1).map((v,i) => row.length > 2 ? rows[0][i+1] + "：" + v : v);
      append(items, question, row[0] + "：" + details.join("。"));
      break;
    }
    if (items.length >= 4) return;
  }
}

const reportTopics: [RegExp, string][] = [
  [/^(?:授課語言|授课语言|教学语言|教學語言|教學語文|教学语文|課程語言|课程语言|語言|语言)$/, "孩子上課會用到哪些語言？"],
  [/^(?:升中(?:關係|关系|路徑|路径|銜接|衔接|去向)?|中學關係|中学关系|升小(?:支援|支持|數據|数据|去向|路徑|路径)?|小一去向)$/, "從這所學校升學，有哪些銜接安排或往屆資料？"],
  [/^(?:學費|学费|費用|费用|收費|收费)(?:[（(／/].{0,22})?$/, "學費和其他開支怎樣分開看？"],
  [/^(?:小一入學|小一入学|招生|收生制度|收生安排|收生|入學途徑|入学途径|申請方式|申请方式|中一入學|中一入学)$/, "家長應循哪個途徑申請學位？"],
  [/^(?:高中課程|高中课程|課程路線|课程路线|主要公開考試|主要公开考试|課程體系|课程体系|課程年級|课程年级)$/, "學校提供甚麼課程或公開考試途徑？"],
  [/^(?:班制|學段|学段|級別|级别|班級編制|班级编制|學段與規模|学段与规模|PN\s*班)$/, "學校開哪些級別或班次？"],
  [/^(?:校址|校舍|地區|地区|地址|位置與辦學|位置与办学|校址[／/]校[网網]|校區範圍|校区范围)$/, "學校位於哪個地區或校址？"],
  [/^(?:學校類別|学校类别|類別|类别|學校身份|学校身份|類型|类型|學校性質|学校性质)$/, "這所學校屬於哪一類？"],
  [/^(?:師生比|师生比|班級[／/]師資|班级[／/]师资)$/, "公開資料怎樣描述班級或師資？"]
];

export function reportQuestions(body: string): ParentQuestion[] {
  const firstTable = body.match(/<table\b[^>]*>[\s\S]*?<\/table>/i)?.[0] || "";
  const overview = tableRows(firstTable);
  const rows = overview;
  const items: ParentQuestion[] = [];
  for (const [label, question] of reportTopics) {
    const row = rows.find(([key, value]) => label.test(key) && value && value.length <= 190);
    if (row) append(items, question, row[0] + "：" + row.slice(1).filter(Boolean).join("　"));
    if (items.length === 5) break;
  }
  const topics: [RegExp, string][] = [
    [/教学语言|授课语言|上课语言|語言安排|语言安排|语言组合|语言环境/, "課堂用哪種語言，家長要留意甚麼？"],
    [/升中安排|升中路线|升学成果|高中方向|长程路线|直屬中學|直属中学|联系中学|联系.*中学|一条龙|升学路径|高中路线|课程出口|主要公开课程/, "孩子離校後主要銜接哪所中學或哪套課程？"],
    [/学费|收费|费用|膳費/, "編預算時應按哪個學年和收費項目計？"],
    [/招生|申请|申請|收生|插班|入学|入读条件|小一状态|中一入口|入口|自行分配学额|小一入学|20\d\d.\d\d小一/, "申請哪個級別或收生階段，需要看哪些條件？"],
    [/课程|課程|学习路线|课堂|^教学$|日常学习|^学习$|小学及语言|教育重点|路线与体验/, "孩子會讀哪一套課程？"],
    [/地区|校网|通勤|校区|校址|地點|地理|小学位置|地址|校址|校舍地址|注册校舍|所在地|^地点$|^位置$/, "日常接送要按哪個地區或校址規劃？"],
    [/类别|类型|性质|^身份$|^办学$|辦學|^学校$|身份与路线|办学身份|学校身份|性别|办学与时段/, "學校的辦學類別和收生對象是甚麼？"],
    [/规模|班级|级别|班別|学段|班制|阶段|級別|年级|年龄|上课时间|班别|作息|时段/, "學校的級別、班級或上課時間怎樣安排？"],
    [/师资|教师|师生比|班师比/, "學校公布了哪些師資數字？"],
    [/校车|交通|寄宿|住宿/, "上學交通或住宿有甚麼安排？"],
    [/家庭适配|较合适的家庭/, "哪類家庭較適合這所學校？"],
    [/平台.*级依据|平台.*級依據|评级与边界|评级与范围/, "平台評級主要根據甚麼？"],
    [/办学方向|办学背景|办学团体|教育取向|教学特色/, "學校的辦學背景或教學取向是甚麼？"]
  ];
  if (items.length < 4) for (const [pattern, question] of topics) {
    const row = overview.find(([key, value]) => key && key.length < 30 && pattern.test(key) && value &&
      !items.some(i => i.answer.includes(value)) && value.length < 220);
    if (row) append(items, question, row[0] + "：" + row.slice(1).filter(Boolean).join("　"));
    if (items.length >= 4) break;
  }
  if (items.length < 4) {
    const lessons: [RegExp, string][] = [
      [/^(Year 3|Grade 3|小三|P3)$/, "讀到小三或同級時，孩子實際會做甚麼課業？"],
      [/^Year 3至4|^國際部Year 3|^国际部Year 3|^小二至小三/, "中小學段有哪些課堂或課業例子？"],
      [/^派位路径$/, "有哪些派位入學途徑？"],
      [/^教学路线$/, "教學和公開考試走哪條路線？"],
      [/^(Year 7–9|完整 IBDP)$/, "這個階段的課程怎樣銜接下一階段？"],
      [/^(课程风格|课程政策|发展重点|教育理念|初中特色安排|初中科目)$/, "課堂或科目安排有甚麼特色？"],
      [/^(初中中文授课|中文科|初中英文授课|教学语言与科目)$/, "不同學科的授課語言怎樣安排？"],
      [/^(PN|K1)$/, "這個級別提供哪種安排？"],
      [/^(英文部|国际部路线)$/, "英文或國際學部走哪條課程路線？"],
      [/^(德文部|法语部路线)$/, "另一語言學部的課程有何不同？"],
      [/^从本地或内地转入$/, "從本地或內地學校轉入，要先核對甚麼？"],
      [/^两个校舍$/, "不同年級在哪個校舍上課？"],
      [/^毕业阶段$/, "兩個學部的畢業考試有何分別？"],
      [/^(2027 自行分配|2027 统一时间)$/, "2027年入學可先按哪些官方日期準備？"],
      [/^(初中|前期中学|G7–G9|IS 初中|MYP Year 6–10)$/, "初中讀哪些課程？"],
      [/^(高中必修|高中核心与选修|高中|HKDSE)$/, "到高中要修哪些核心或選修科目？"],
      [/^(高中选修|GCE A-Level|FS 高中|中段)$/, "高中選科或另一課程路線有甚麼條件？"],
      [/^(语言差异|日语及韩语|MYP 授课语言|语言政策|语言)$/, "哪些科目或級別要留意授課語言？"],
      [/^(身份与校址|学校与校址|通勤)$/, "上學前要確認哪個校址及交通安排？"],
      [/^(2027\/28 K1|K1学额|小一当前状态|当前小一状态)$/, "報讀入學班時，校方公布了甚麼安排？"],
      [/^(一条龙|中学|女生想报圣保禄学校小学部)$/, "升讀相關學校有甚麼條件？"],
      [/^(学费与堂费|学费|本地生|2026\/27學費)$/, "學費和其他收費怎樣計？"],
      [/^(办学理念|办学取向|学校方向|教育重点|办学结构)$/, "學校怎樣安排教學或辦學？"],
      [/^(升小支持|升中路径|课程特色)$/, "平台怎樣評估這所學校的課程或升學支援？"]
    ];
    reviewTables(body, lessons, items);
  }
  return items;
}

const comparisonQuestions: ParentQuestion[] = [
  {question:"怎樣比較兩校的全年實付開支？",answer:"對準同一學年、校部與班別。把學費乘以實際期數，另列膳費、校車及必須購置的用品，留位費則查清能否抵扣學費。"},
  {question:"看到兩校有升學聯繫，還要查甚麼？",answer:"分開查申請資格、是否有面試或保留學額，以及往屆有多少人實際入讀。獲邀、獲錄和最後註冊可能是三組不同的學生。"},
  {question:"家庭應該先參觀哪一所？",answer:"先列出會直接影響入讀的條件，例如授課語言、接送時間或可接受的年費。官方資料未能解答而又會改變決定的那一校，值得先預約。"},
  {question:"家長分享提到的優缺點怎樣比較？",answer:"先認清留言指哪個學年、校部和班別，再把具體問題帶到校方查問。單一家庭的感受適合作提問線索，不能當全校的統計。"}
];
const primaryNetQuestions: ParentQuestion[] = [
  {question:"獲派首三志願的比例，等於第一志願成功率嗎？",answer:"首三包括第一、第二及第三志願。沒有逐個志願的分項數據，不能以這個比例估算孩子獲派某校的機會。"},
  {question:"第四志願及以後，是否還要加上第十一志願及以後的人數？",answer:"第十一及以後已計入第四及以後，兩項不能相加。計算任何比例時都要用同一學年及同一批乙部獲派學生做分母。"},
  {question:"全網學額看來足夠，可否只填心儀的幾所？",answer:"全網總額包含不同學校。把孩子若獲派也願意入讀的學校按真正意願排下去；熱門校的個別需求，不能由全網總數推算。"}
];
const secondaryNetQuestions: ParentQuestion[] = [
  {question:"每100個學位的人數是報名實數嗎？",answer:"這是按文中參考學校、公開學位及假設參與比例推算的比較值。50%這一行假設有一半潛在人選仍爭這批學位，個別學生的機會另受志願、性別限制和可選學校影響。"},
  {question:"沒有直屬或聯繫資格，應先看哪欄？",answer:"先看乙部的非保留位，即文中所稱公開位。保留位有指定小學和資格條件，不能全數計入自己可爭的學額。"},
  {question:"只想讀表內兩三所，能照用全區的競爭等級嗎？",answer:"先扣除不考慮的學校，再按孩子性別看剩下多少可選公開位。需求也會隨學校組合改變，不能把全區每百位人數直接當成這幾所的比率。"}
];

export function blogQuestions(post: BlogPost, isComparison: boolean): ParentQuestion[] {
  const limit = ["k1-late-application-2027-28", "p1-central-allocation-form-2027"].includes(post.slug) ? 7 : 6;
  const items = [...(post.faq || [])].slice(0, limit);
  if (items.length >= 4) return items;
  // Several older guides already publish parent questions as bold lead-ins
  // inside paragraphs. Mark up those answers before adding any new copy.
  for (const match of post.body.matchAll(/<p\b[^>]*>\s*<strong[^>]*>([^<]{3,120}[？?])<\/strong>([\s\S]*?)<\/p>/gi)) {
    const answer = text(match[2]);
    if (answer.length >= 8 && answer.length <= 260) append(items, text(match[1]), answer);
    if (items.length >= 4) return items;
  }
  const primary = /^primary-net-\d+-analysis$|^net40-ranking$/.test(post.slug);
  const secondary = post.slug.endsWith("-secondary-net-analysis");
  // Older tables have count and percent columns. Never read a pair of annual counts as those columns.
  const twoYears = primary && tableRows(post.body).some(([, a, b]) => a === "2024年" && b === "2025年");
  if (primary && !twoYears) {
    const intro = post.body.match(/<h2[^>]*>[^<]*(?:前三|首三)[\s\S]*?<\/h2>\s*<p[^>]*>([\s\S]*?)<\/p>/);
    const row = tableRows(post.body).find(([label]) => /^(?:第一至第三|首三)/.test(label));
    if (intro && row?.length === 3) {
      const cohort = text(intro[1]).replace(/下表[^。]*。/g,"");
      append(items,"往屆有多少孩子獲派乙部前三志願？",cohort + " 首三志願：" + row.slice(1).join("，") + "。");
      const results = tableRows(post.body);
      const fourth = results.find(([key]) => /^第四/.test(key));
      const eleventh = results.find(([key]) => /^第十一/.test(key));
      if (fourth?.length === 3 && eleventh?.length === 3) append(items,"同一屆排到第四志願及以後的有多少人？第十一及以後另計嗎？",
        fourth[0] + "有" + fourth[1] + "，佔" + fourth[2] + "；當中" + eleventh[1] + "獲派第十一志願或以後，佔同一乙部分母的" + eleventh[2] + "。兩組不可相加。");
    }
  }
  if (secondary) {
    const figures = [...post.body.matchAll(/<strong>([男女]孩[^<]*(?:每100|每 100)[^<]*)<\/strong>/g)].slice(0,2);
    if (figures.length === 2) append(items,"按文中假設，男孩和女孩的競爭程度各是多少？", figures.map(m=>text(m[1])).join("。") + "。這是文中50%情境的估算。");
    const firstTable = post.body.match(/<table\b[^>]*>[\s\S]*?<\/table>/i)?.[0] || "";
    const scenarios = tableRows(firstTable);
    const high = scenarios.find(([label])=>/75[%％]/.test(label));
    if (high?.length === 3) append(items,"如果每100名潛在人選有75人仍爭這批學位，男、女孩各有多擠？",
      "沿用文中的參考學校及乙部公開位，在75%情境下，男生：" + high[1] + "；女生：" + high[2] + "。比例是情境假設，並非當屆實際報名人數。");
  }
  const refs: Record<string, ({head: string; key: string; q: string} | {heading: string; q: string})[]> = faqReferences;
  if (refs[post.slug]) {
    const sections = [...post.body.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2\b|$)/gi)];
    const tables = [...post.body.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/gi)].map(m => tableRows(m[0]));
    for (const ref of refs[post.slug]) {
      if (items.length >= 4) break;
      if ("heading" in ref) {
        const section = sections.find(m => text(m[1]) === ref.heading);
        const paragraph = section?.[2].match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
        if (paragraph) append(items, ref.q, text(paragraph[1]));
      } else {
        for (const [header, ...rows] of tables) {
          if (header?.[0] !== ref.head) continue;
          const row = rows.find(r => r[0] === ref.key && r.length === header.length);
          if (!row) continue;
          const answer = row.slice(1).map((value,i) => row.length > 2 ? header[i+1] + "：" + value : value).join("。");
          append(items, ref.q, answer);
          break;
        }
      }
    }
  }
  if (items.length < 4 && /^(?:delia-primary|eduhk-jcps-guide|funful-kg|lht-primary|plk-camoes-primary|st-joseph-primary|st-margaret-kg|st-margaret-primary|wellcome-kg)$/.test(post.slug)) {
    for (const item of reportQuestions(post.body)) {
      append(items,item.question,item.answer);
      if (items.length >= 4) break;
    }
  }
  if (items.length < 4 && post.slug.endsWith("-s1-interview-2027")) {
    const lead = post.body.match(/^\s*<p[^>]*>([\s\S]*?)<\/p>/i);
    if (lead) append(items,"這所學校當屆中一申請，首先要留意甚麼？",text(lead[1].replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, "")));
  }
  // A complete question immediately followed by its own prose answer. Skip headings
  // introducing tables or bullet lists: a partial extract could change the conclusion.
  if (items.length < 4) for (const match of post.body.matchAll(/<h[23]\b[^>]*>([^<]{4,72}[？?])<\/h[23]>\s*<p\b[^>]*>((?:(?!<\/p>)[\s\S])*)<\/p>/g)) {
    const answer = text(match[2]);
    if (answer.length >= 20 && answer.length <= 200 && !/下表|如下|以下|见下|見下|[:：]$/.test(answer)) append(items, text(match[1]), answer);
    if (items.length >= 4) break;
  }
  if (items.length < 4 && /interview/.test(post.slug)) {
    const criteria: [RegExp, string][] = [
      [/^(?:學業|學業成績|學業及操行|學業及教育局成績次第|學業及教育局次第)$/, "學業成績在這所學校佔多少？"],
      [/^(?:課外活動|校內外學習經歷|課外活動、服務及專長|活動及獎項|其他學習經歷及成就)$/, "校方怎樣評估活動及學習經歷？"],
      [/^(?:面試|面試及技能測試)$/, "面試或技能測試在取錄時佔多少？"],
      [/^(?:品行|操行|操行及活動)$/, "操行在評分中佔多少？"],
      [/^(?:首輪|第一階段|挑選面試人選|本屆入學考慮)$/, "首輪怎樣挑選申請人？"],
      [/^(?:次輪|第二階段|最終取錄|校方另刊面試遴選說明)$/, "入圍後的考核與首輪有何分別？"],
      [/^(?:音樂及體育|與真光聯繫|教育局成績次第)$/, "這所學校還會考慮哪項收生條件？"],
      [/^(?:K1面试|面见日期|面试时段|本届题目|旧面见资料|往年面见|旧K1体验)$/, "學校已確認了哪些安排，哪些只屬往屆經驗？"],
      [/^(?:2027.28.*(?:日程|申请)|报名状态|已结束的报名|报名及选时|申请年龄|学校及年级|申请)$/, "要核對哪個入學級別、時段或報名條件？"],
      [/^(?:录取通知|结果|当天文件|入场及陪同)$/, "通知家長時有哪些細節要核對？"],
      [/^(?:入圍|甄選面試人選|首轮面试|第一次面见|面试安排|面见形式|面见日期与形式|面见日期和形式)$/, "學校怎樣安排首輪面見或甄選面試人選？"],
      [/^(?:取錄|取錄評分|評分|收生準則|重要比重)$/, "面試後按哪些項目評分？"],
      [/^(?:出生日期|出生范围|申请年级|入学级别|申請資格|入学年龄)$/, "今屆開放哪些年齡或年級申請？"],
      [/^(?:报名|网上报名|申请日期|首轮报名|2027\/28 报名|表格下载)$/, "遞交申請要留意哪些日期和手續？"],
      [/^(?:面见|面见通知|面见时间及题目|本届面见日期|面试与结果)$/, "如何核實面見日期和考核內容？"],
      [/^(?:面见语言|语言及支援|面試語言)$/, "面見時用甚麼語言？"],
      [/^(?:结果|结果通知|注册安排|候補通知)$/, "放榜後按甚麼通知留位或註冊？"],
      [/^(?:校舍|地点|面见地点)$/, "要到哪個校舍報到？"],
      [/^(?:陪同|面见机会|谁可陪同)$/, "誰可陪同孩子參加面見？"]
    ];
    reviewTables(post.body,criteria,items);
  }
  const supplemental = primary ? primaryNetQuestions : secondary ? secondaryNetQuestions : isComparison ? comparisonQuestions : [];
  for (const {question,answer} of supplemental) {
    if (items.length >= 4) break;
    append(items,question,answer);
  }
  return items;
}

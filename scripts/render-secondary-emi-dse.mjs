import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";
import * as opencc from "opencc-js";

const simplified = opencc.Converter({ from: "hk", to: "cn" });
const payload = JSON.parse(
  readFileSync("src/content/secondary-emi-dse-2026.json", "utf8"),
);

const { meta, summary, districts, schools } = payload;

assert.equal(summary.totalSchools, 439);
assert.equal(summary.totalS1Classes, 1733);
assert.equal(summary.emiMath, 227);
assert.equal(summary.mixMath, 113);
assert.equal(summary.cmiMath, 99);
assert.equal(summary.degreeEnrolled, 82);
assert.equal(summary.pending, 26);
assert.equal(districts.length, 18);
assert.equal(schools.length, 439);

const csvCell = (val) => {
  const s = String(val ?? "");
  return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};

const n = (v) => Number(v).toLocaleString("en-US");

const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 800, height: 1130, deviceScaleFactor: 2 });
  mkdirSync("public/data", { recursive: true });

  const sortedByEmi = [...districts].sort(
    (a, b) => b.emiMathPct - a.emiMathPct || b.total - a.total,
  );
  // Featured contrast rows: top EMI + high mix + low EMI + zero-DSS districts + largest cohorts
  const featuredSlugs = [
    "central-western",
    "sham-shui-po",
    "kowloon-city",
    "sha-tin",
    "yuen-long",
    "kwun-tong",
    "kwai-tsing",
  ];
  const featured = featuredSlugs.map((slug) =>
    districts.find((d) => d.slug === slug),
  );

  for (const locale of ["tc", "sc"]) {
    const t = (s) => (locale === "sc" ? simplified(s) : s);
    const base = "public/data/secondary-emi-dse-2026-" + locale;
    const pageUrl = `https://hkschool.guide/${locale === "sc" ? "cn/" : ""}lists/secondary-emi-dse-2026`;

    // 1. 18-district CSV
    const distCsv = [
      t(
        "地區,英文名,中學總數,2026/27中一已填報班數,資助數,直資數,官立數,2027/28擬開數學英文欄(校),英文欄列數學佔比,僅班組欄列數學(校),兩欄未列數學(校),含英語數學合計佔比,有公開試/升學記錄(校),公開學士實際入讀人數或比例(校),尚待補證(校),來源出處",
      ),
      ...sortedByEmi.map((d) =>
        [
          t(d.zh),
          d.en,
          d.total,
          d.s1Classes,
          d.aidedCount,
          d.dssCount,
          d.govCount,
          d.emiMath,
          `${d.emiMathPct}%`,
          d.mixMath,
          d.cmiMath,
          `${d.emiOrMixPct}%`,
          d.hasExam,
          d.degreeEnrolled,
          d.pending,
          meta.sources[0].url,
        ]
          .map(csvCell)
          .join(","),
      ),
    ];
    writeFileSync(
      `public/data/secondary-emi-dse-2026-districts-${locale}.csv`,
      "\uFEFF" + distCsv.join("\r\n") + "\r\n",
    );

    // 2. 439-school CSV
    const tierLabel = (tier) =>
      tier === "emi"
        ? t("英文欄列數學")
        : tier === "mix"
          ? t("僅班組欄列數學")
          : t("兩欄未列數學");

    const schCsv = [
      t(
        "地區,學校名稱,資助類型,學生性別,2026/27中一班數,2027/28擬開科目數學分類,英文授課科目,按班組教學備註,自行分配狀態,統一派位狀態,公開升學資料口徑,屆別,站內學校檔案,深度報告,官方公開資料出處",
      ),
      ...schools.map((s) =>
        [
          t(s.districtZh),
          t(s.name),
          t(s.kind),
          t(s.sex),
          s.classes || "",
          tierLabel(s.moiTier),
          t(s.enSubjects),
          t(s.mixNote),
          t(s.dp),
          t(s.central),
          t(s.outcomeScope),
          t(s.cohort),
          `https://hkschool.guide/${locale === "sc" ? "cn/" : ""}schools/secondary/${s.slug}`,
          s.reportSlug
            ? `https://hkschool.guide/${locale === "sc" ? "cn/" : ""}reports/${s.reportSlug}`
            : "",
          s.primaryRefUrl || meta.sources[0].url,
        ]
          .map(csvCell)
          .join(","),
      ),
    ];
    writeFileSync(
      `public/data/secondary-emi-dse-2026-schools-${locale}.csv`,
      "\uFEFF" + schCsv.join("\r\n") + "\r\n",
    );

    // 3. One-page PDF + PNG
    const html = `<!DOCTYPE html><html lang="${locale === "sc" ? "zh-Hans" : "zh-HK"}"><style>
@page{size:800px 1130px;margin:0}*{box-sizing:border-box}
body{margin:0;font:15.5px/1.44 "PingFang HK","Noto Sans CJK TC",sans-serif;background:#faf8f1;color:#1c1917;font-variant-numeric:tabular-nums}
main{padding:26px 42px 22px}
header,footer{display:flex;justify-content:space-between;align-items:center}
header{font-weight:600;padding-bottom:10px;border-bottom:2px solid #292524}
label,footer,small{font-size:13px}
h1{font-size:30px;line-height:1.22;margin:15px 0 8px;letter-spacing:-0.6px}
p{margin:6px 0 12px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:11px;padding:13px 16px;border-radius:14px;background:#292524;color:#fff}
.stats b{font-size:25px;display:block;line-height:1.25}
.stats span{font-size:12px;opacity:0.88}
h2{font-size:19px;margin:16px 0 8px}
table{border-collapse:collapse;width:100%;font-size:14px}
th,td{text-align:right;padding:7px 5px;border-bottom:1px solid #d6d3d1}
th:first-child,td:first-child{text-align:left}
thead{background:#ebe7dc;font-size:13px}
.bar{background:#e7e5e4;display:flex;height:8px;margin-top:4px;border-radius:2px}
.bar span{background:#5b21b6;border-radius:2px}
.sub{color:#5b21b6}
aside{border-left:4px solid #5b21b6;background:#f3effb;padding:10px 14px;margin:12px 0;font-size:14px}
footer{border-top:1px solid #a8a29e;padding-top:10px;margin-top:12px}
a{color:inherit}
small{display:block;line-height:1.4;color:#57534e}
</style><main>
<header><span>港學薈　/　全港中學教學語言與升學透明度研究</span><label>全港 18 區 439 校　·　2026.12.31</label></header>
<h1>全港 ${summary.totalSchools} 所中學 ${summary.emiMathPct}% 擬以英文教數學<br> ${summary.degreeEnrolled} 校公開學士實際入讀人數或比例（${summary.degreeEnrolledPct}%）</h1>
<p>逐校核對《中學概覽 2026/27》及各校公開年報顯示：437 校填報共 ${n(summary.totalS1Classes)} 班中一。2027/28 擬開科目中， ${summary.emiMath} 校（${summary.emiMathPct}%）在英文欄列出數學，另有 ${summary.mixMath} 校（${summary.mixMathPct}%）僅在班組欄列出數學；升學口徑方面，僅 ${summary.degreeEnrolled} 校列出學士實際入讀人數或比例，${summary.offerOrIntent} 校僅列取錄或升學意向，${summary.pending} 校仍待補證。</p>
<div class="stats">
  <div>納統中學 / 中一班數<b>${summary.totalSchools} 校</b><span>共開辦 ${n(summary.totalS1Classes)} 班中一</span></div>
  <div>擬在英文欄列數學<b>${summary.emiMathPct}%</b><span>${summary.emiMath} 校列英文欄 ＋ ${summary.mixMath} 校僅列班組欄</span></div>
  <div>公開學士實際入讀<b>${summary.degreeEnrolled} 校</b><span>僅佔 ${summary.degreeEnrolledPct}%（非取錄率）</span></div>
  <div>升學實證尚待補證<b>${summary.pending} 校</b><span>佔 ${summary.pendingPct}%（多為新校/特定課程）</span></div>
</div>
<h2>18 區代表分區教學語言與實證透明度對照</h2>
<table>
<thead><tr><th>分區</th><th>校數 / 中一班</th><th>直資校</th><th>英文欄列數學（佔比）</th><th>學士實際入讀實證</th></tr></thead>
<tbody>
${featured
  .map(
    (d) =>
      `<tr><th>${d.zh}</th><td>${d.total} 校 / ${d.s1Classes} 班</td><td>${d.dssCount} 所</td><td class="sub"><b>${d.emiMath} / ${d.total}（${d.emiMathPct}%）</b><div class="bar"><span style="width:${d.emiMathPct}%"></span></div></td><td>${d.degreeEnrolled} 校（${d.degreeEnrolledPct}%）</td></tr>`,
  )
  .join("")}
</tbody>
</table>
<small>圖條範圍 0–100%。選取英文數學比例較高、校數最多及零直資對照地區呈現；完整 18 區與 439 校明細見互動報告與 CSV。</small>
<aside>升學數字最大的陷阱是「口徑混用」：${summary.offerOrIntent} 所中學公布的是「聯招/大學取錄或升學意向」，${summary.degreeEnrolled} 所才是「學士實際入讀人數或比例」，${summary.subjectRates} 所僅列「分科達標率或合格率」——同一表格內不能直接把取錄意向當成實際升學率比較。</aside>
<small>資料來源　家庭與學校合作事宜委員會《中學概覽 2026/27》（439 校，2026/27 中一班數、2027/28 擬開科目）；各校公開周年報告（2024/25 及 2025/26 學年）與公開文憑試摘要。本報告不設民間 Band 1/2/3 分級。</small>
<footer><b>港學薈整理 · 2026.12.31</b><a href="${pageUrl}">${pageUrl.replace("https://", "")}</a></footer>
</main></html>`;

    await page.setContent(t(html));
    const height = await page.$eval("main", (el) => el.offsetHeight);
    console.log(locale, "height:", height);
    assert(height <= 1130, `${locale} height ${height} > 1130`);
    await page.screenshot({ path: base + ".png" });
    await page.pdf({
      path: base + ".pdf",
      printBackground: true,
      preferCSSPageSize: true,
    });

    // 4. Press Markdown Brief
    const pressMd = t(`# 香港 18 區中學授課語言與升學資料透明度報告｜439 校實況

> 資料發布頁：${pageUrl}  
> 科目及班數核驗日期：2026-12-31 ｜ 官方基線：《中學概覽 2026/27》及各校公開年報／文憑試公告

## 核心數據摘要
- **全港納統學校與中一班數**：共 **${summary.totalSchools} 所**（資助 ${summary.kinds.aided}、直資 ${summary.kinds.dss}、官立 ${summary.kinds.gov}、按位津貼 ${summary.kinds.caput}），其中 437 校填報 **${n(summary.totalS1Classes)} 班中一**。
- **2027/28 擬開初中數學**：**${summary.emiMath} 所（${summary.emiMathPct}%）** 在英文欄列出數學；**${summary.mixMath} 所（${summary.mixMathPct}%）** 僅在班組欄列出數學；**${summary.cmiMath} 所（${summary.cmiMathPct}%）** 兩欄均未列數學。
- **地區差異顯著**：中西區英文欄列數學比例達 **81.8%（9/11 校）**、深水埗區 **68.0%（17/25 校）**、油尖旺區 **64.7%（11/17 校）**；反觀南區 **35.7%**、觀塘區 **39.4%**、大埔區 **40.0%**。此外，全港 56 所直資中學主要分佈於 15 區，**葵青、荃灣、屯門三區均為 0 所直資**。
- **公開升學資料口徑透明度**：${summary.hasExam} 所（${summary.hasExamPct}%）備有公開試或升學紀錄，但僅 **${summary.degreeEnrolled} 所（${summary.degreeEnrolledPct}%）** 明確披露「學士實際入讀人數或比例」；**${summary.offerOrIntent} 所（22.3%）** 列的是取錄或升學意向，**${summary.subjectRates} 所（19.4%）** 為分科成績或達標率，另有 **${summary.pending} 所（${summary.pendingPct}%）** 尚待補證。

## 可下載公開數據檔案
- 18 區匯總 CSV：\`${pageUrl.replace(/\/lists\/.*/, "")}/data/secondary-emi-dse-2026-districts-${locale}.csv\`
- 439 校明細 CSV：\`${pageUrl.replace(/\/lists\/.*/, "")}/data/secondary-emi-dse-2026-schools-${locale}.csv\`
- 一頁圖表 PDF：\`${pageUrl.replace(/\/lists\/.*/, "")}/data/secondary-emi-dse-2026-${locale}.pdf\`
- 分享資訊圖 PNG：\`${pageUrl.replace(/\/lists\/.*/, "")}/data/secondary-emi-dse-2026-${locale}.png\`

## 引用口徑提醒
引用本組數據時，請勿把「取錄或升學意向」（${summary.offerOrIntent} 校）與「學士實際入讀人數或比例」（${summary.degreeEnrolled} 校）混為一談，亦不應套用民間「Band 1/2/3」標籤。
`);
    writeFileSync(`${base}-press.md`, pressMd, "utf8");
  }
} finally {
  await browser.close();
}

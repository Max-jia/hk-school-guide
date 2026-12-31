import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";
import * as opencc from "opencc-js";

const simplified = opencc.Converter({ from: "hk", to: "cn" });
const payload = JSON.parse(readFileSync("src/content/kg-closures-vacancies.json", "utf8"));

const { yearly, vacancySnapshots, districts, schools, meta } = payload;
const y2019 = yearly.find((y) => y.year === 2019);
const y2025 = yearly.find((y) => y.year === 2025);
assert.equal(y2019.schoolsTotal, 1049);
assert.equal(y2025.schoolsTotal, 958);
assert.equal(y2025.accommodation, 152934);
assert.equal(y2025.enrolment, 113204);
assert.equal(y2025.unused, 39730);
assert.equal(
  districts.reduce((s, d) => s + d.closures.fiveYearTotal, 0),
  110,
);
assert.equal(schools.length, 708);
assert.equal(vacancySnapshots["2026_27"].k1Y, 550);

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

  const sortedByVac = [...districts].sort(
    (a, b) => b.vacancy2026_27.k1YPct - a.vacancy2026_27.k1YPct || b.closures.fiveYearTotal - a.closures.fiveYearTotal,
  );
  // Featured 6 districts for the 1-page brief: top closures + highest/lowest K1 vacancy rate contrast
  const featuredSlugs = ["eastern", "sha-tin", "kwai-tsing", "kwun-tong", "kowloon-city", "wan-chai"];
  const featured = featuredSlugs.map((slug) => districts.find((d) => d.slug === slug));

  for (const locale of ["tc", "sc"]) {
    const t = (s) => (locale === "sc" ? simplified(s) : s);
    const base = "public/data/kg-closures-vacancies-" + locale;

    // 1. 18-district CSV
    const distCsv = [
      t(
        "地區,2020/21停辦,2021/22停辦,2022/23停辦,2023/24停辦,2024/25停辦,五年停辦合計,2025學額,2025學生人數,2025未用學額,2025未用率,2024/25公布紀錄數,2024/25_K1有空缺,2025/26公布紀錄數,2025/26_K1有空缺,2026/27公布紀錄數,2026/27_K1有空缺,2026/27_K1候補,2026/27_K1額滿,2026/27_K1空缺比例,2026/27_K2有空缺,2026/27_K3有空缺,2026/27任意級別有空缺,2026/27任意級別空缺比例,停辦出處1,停辦出處2,學額出處,2026/27空缺出處",
      ),
      ...sortedByVac.map((d) =>
        [
          t(d.zh),
          d.closures["2020_21"],
          d.closures["2021_22"],
          d.closures["2022_23"],
          d.closures["2023_24"],
          d.closures["2024_25"],
          d.closures.fiveYearTotal,
          d.enrolment2025.accommodation,
          d.enrolment2025.enrolment,
          d.enrolment2025.unused,
          d.enrolment2025.unusedPct + "%",
          d.vacancy2024_25.total,
          d.vacancy2024_25.k1Y,
          d.vacancy2025_26.total,
          d.vacancy2025_26.k1Y,
          d.vacancy2026_27.total,
          d.vacancy2026_27.k1Y,
          d.vacancy2026_27.k1P,
          d.vacancy2026_27.k1N,
          d.vacancy2026_27.k1YPct + "%",
          d.vacancy2026_27.k2Y,
          d.vacancy2026_27.k3Y,
          d.vacancy2026_27.anyY,
          d.vacancy2026_27.anyYPct + "%",
          meta.sources.lcq20_annex1.url,
          meta.sources.edb089_fc_2026.url,
          meta.sources.enrol_2025.url,
          meta.sources.vacancy_2026_27.url,
        ]
          .map(csvCell)
          .join(","),
      ),
    ];
    writeFileSync(
      `public/data/kg-closures-vacancies-districts-${locale}.csv`,
      "\uFEFF" + distCsv.join("\r\n") + "\r\n",
    );

    // 2. 708-record CSV
    const schCsv = [
      t("地區,學校註冊編號,中文校名,英文校名,K1空缺,K2空缺,K3空缺,截至日期,站內學校檔案,官方CSV出處"),
      ...schools.map((s) =>
        [
          t(s.districtZh),
          s.scrn,
          t(s.nameTc),
          s.nameEn,
          s.k1,
          s.k2,
          s.k3,
          s.asAt,
          s.profileSlug
            ? `https://hkschool.guide/${locale === "sc" ? "cn/" : ""}schools/kindergarten/${s.profileSlug}`
            : "",
          meta.sources.vacancy_2026_27.url,
        ]
          .map(csvCell)
          .join(","),
      ),
    ];
    writeFileSync(
      `public/data/kg-closures-vacancies-schools-${locale}.csv`,
      "\uFEFF" + schCsv.join("\r\n") + "\r\n",
    );

    // 3. One-page PDF + PNG
    const html = `<!DOCTYPE html><html lang="${locale === "sc" ? "zh-Hans" : "zh-HK"}"><style>
@page{size:800px 1130px;margin:0}*{box-sizing:border-box}
body{margin:0;font:16px/1.46 "PingFang HK","Noto Sans CJK TC",sans-serif;background:#faf8f1;color:#133d39;font-variant-numeric:tabular-nums}
main{padding:28px 44px 22px}
header,footer,.line{display:flex;justify-content:space-between;align-items:center}
header{font-weight:600;padding-bottom:10px;border-bottom:2px solid #194d46}
label,footer,small{font-size:13.5px}
h1{font-size:32px;line-height:1.2;margin:16px 0 8px;letter-spacing:-0.8px}
p{margin:6px 0 12px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:13px 18px;border-radius:14px;background:#143f39;color:#fff}
.stats b{font-size:26px;display:block;line-height:1.25}
.stats span{font-size:12.5px;opacity:0.9}
h2{font-size:20px;margin:18px 0 8px}
table{border-collapse:collapse;width:100%;font-size:14.5px}
th,td{text-align:right;padding:8px 5px;border-bottom:1px solid #bdc8bc}
th:first-child,td:first-child{text-align:left}
thead{background:#e4ece5;font-size:13.5px}
.bar{background:#ece1d9;display:flex;height:8px;margin-top:4px;border-radius:2px}
.bar span{background:#ad4643;border-radius:2px}
.sub{color:#9a3c3d}
aside{border-left:4px solid #b57522;background:#f4ecdb;padding:10px 15px;margin:13px 0;font-size:14.5px}
footer{border-top:1px solid #789590;padding-top:10px;margin-top:12px}
a{color:inherit}
small{display:block;line-height:1.4}
</style><main>
<header><span>港學薈　/　幼稚園學額與空缺研究</span><label>全港 18 區　·　2026.12.31</label></header>
<h1>幼稚園日校六年少 91 所<br>全港 26% 學額未用，550 筆紀錄列有 K1 空缺</h1>
<p>教育局最新統計顯示，2025/26 學年全港幼稚園日校減至 958 所，較 2019 年峰值少 91 所。2020/21 至 2024/25 五學年累計 110 所停辦（含合併及搬遷）。截至 2026 年 11 月 3 日，708 筆校舍紀錄對應 701 個學校編號，550 筆列有 K1 空缺（77.7%）。</p>
<div class="stats">
  <div>2019→2025 淨減<b>91 所</b><span>1,049 → 958 所日校</span></div>
  <div>五年累計停辦<b>110 所</b><span>2020/21–2024/25 學年</span></div>
  <div>2025 年學額未用<b>26.0%</b><span>39,730 / 152,934 個</span></div>
  <div>2026/27 K1 有空缺<b>77.7%</b><span>550 / 708 筆紀錄</span></div>
</div>
<h2>停辦較多與 K1 空缺較高地區對照</h2>
<table>
<thead><tr><th>地區</th><th>5年停辦</th><th>2025 學額</th><th>學額未用率</th><th>2026/27 K1 有空缺（佔紀錄）</th></tr></thead>
<tbody>
${featured
  .map((d) => {
    const v = d.vacancy2026_27;
    const e = d.enrolment2025;
    return `<tr><th>${d.zh}</th><td>${d.closures.fiveYearTotal} 所</td><td>${n(e.accommodation)}</td><td>${e.unusedPct}%</td><td class="sub"><b>${v.k1Y} / ${v.total}（${v.k1YPct}%）</b><div class="bar"><span style="width:${v.k1YPct}%"></span></div></td></tr>`;
  })
  .join("")}
</tbody>
</table>
<small>圖條範圍 0–100%。選取五年停辦最多首三區（東區、沙田、九龍城）及空缺比例最高／最低代表區（葵青、觀塘、灣仔）對照。</small>
<aside>停辦最多與空缺率最高不是同一批地區。東區五年停辦 15 所居首；葵青（90.6%）與觀塘（88.4%）K1 空缺比例最高；灣仔（57.1%）與九龍城（65.9%）較多學校已額滿或僅列候補。</aside>
<small>資料來源　教育局《2025/26 學年學生人數統計》表 1.1、2.1(A)、2.6（不涵蓋空置課室）；立法會 2024 年 12 月二十題附件一（2020/21–2023/24 停辦）；立法會財委會 EDB089（2024/25 停辦，反映 2025 年 12 月）；教育局 2026/27 K1-K3 空缺 CSV（2026 年 11 月 3 日，只含參加 K1 收生安排公布空缺學校）。</small>
<footer><b>港學薈整理</b><a href="https://hkschool.guide/${locale === "tc" ? "" : "cn/"}lists/kg-closures-vacancies">hkschool.guide/${locale === "tc" ? "" : "cn/"}lists/kg-closures-vacancies</a></footer>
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
  }
} finally {
  await browser.close();
}

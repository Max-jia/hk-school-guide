import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";
import { reportHtml } from "./p1-part-b-pdf.mjs";
import * as opencc from "opencc-js";
const simplified = opencc.Converter({ from: "hk", to: "cn" });
const { netResultsByYear: history, meta } = JSON.parse(
  readFileSync("src/content/p1-allocation-history.json", "utf8"),
);
const p = (x) => x.toFixed(1) + "%";
const rows = [2024, 2025].flatMap((year) =>
  history[year].map(
    ({ net, homeNetTop3: a, homeNet4to10: b, homeNetBeyond10: c }) => {
      const n = a + b + c;
      return {
        year,
        net,
        a,
        b,
        c,
        n,
        first: (100 * a) / n,
        last: (100 * c) / n,
      };
    },
  ),
);
const total = (year) =>
  rows
    .filter((r) => r.year === year)
    .reduce(
      (s, r) => [s[0] + r.n, s[1] + r.a, s[2] + r.b, s[3] + r.c],
      [0, 0, 0, 0],
    );
assert.deepEqual(total(2024), [16879, 13834, 1987, 1058]);
assert.deepEqual(total(2025), [17088, 13218, 2597, 1273]);
assert.equal(
  rows.filter(
    (r) =>
      r.year === 2025 &&
      r.first < rows.find((x) => x.year === 2024 && x.net === r.net).first,
  ).length,
  29,
);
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
  for (const locale of ["tc", "sc"]) {
    const t = (s) => (locale === "sc" ? simplified(s) : s);
    const base = "public/data/p1-part-b-2024-25-" + locale;
    await page.setContent(reportHtml({ locale, t, rows, total, sources: meta.sources }));
    const checks = await page.evaluate(async () => {
      await document.fonts.ready;
      return {
        pages: document.querySelectorAll("article").length,
        records: document.querySelectorAll("tbody tr").length,
        clipped: [...document.querySelectorAll("article, th, td, .parts b")]
          .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          .map((el) => el.textContent.trim().slice(0, 40)),
      };
    });
    assert.deepEqual(checks, { pages: 7, records: 72, clipped: [] });
    await page.pdf({
      path: base + ".pdf",
      printBackground: true,
      preferCSSPageSize: true,
      tagged: true,
      outline: true,
    });
    console.log(locale, "PDF", checks);
    if (process.argv.includes("--pdf-only")) continue;

    const csv = [
      t(
        "年度,住址校網,乙部獲派總人數,首三人數,第四至十人數,第十一及後人數,第四及後合計人數,首三佔比,第四至十佔比,第十一及後佔比,原表頁碼,教育局年報連結",
      ),
      ...rows.map(({ year, net, a, b, c, n, first, last }) =>
        [
          year,
          net,
          n,
          a,
          b,
          c,
          b + c,
          p(first),
          p((100 * b) / n),
          p(last),
          net >= 62 ? 32 : 31,
          meta.sources.find((s) => s.year === year).url,
        ].join(","),
      ),
    ];
    writeFileSync(base + ".csv", "\uFEFF" + csv.join("\r\n") + "\r\n");
    const groups = [40, 91, 34, 41].map((net) =>
      rows.find((r) => r.year === 2025 && r.net === net),
    );
    const html = `<!DOCTYPE html><html lang="${locale === "sc" ? "zh-Hans" : "zh-HK"}"><style>
@page{size:800px 1130px;margin:0}*{box-sizing:border-box}body{margin:0;font:18px/1.55 "PingFang HK","Noto Sans CJK TC",sans-serif;background:#faf8f1;color:#133d39;font-variant-numeric:tabular-nums}main{padding:38px 49px 28px}header,footer,.line{display:flex;justify-content:space-between;align-items:center}header{font-weight:600;padding-bottom:14px;border-bottom:2px solid #194d46}label,footer,small{font-size:15px}h1{font-size:38px;line-height:1.24;margin:24px 0 14px;letter-spacing:-1px}p{margin:10px 0 16px}.stats{padding:16px 23px 19px;border-radius:15px;background:#143f39;color:white}.stats b{font-size:34px;display:block;line-height:1.35}h2{font-size:23px;margin:32px 0 14px}.sub{color:#a34243}table{border-collapse:collapse;width:100%;font-size:17px}th,td{text-align:right;padding:12px 5px;border-bottom:1px solid #bdc8bc}th:first-child{text-align:left}thead{background:#e4ece5;font-size:15px}.bar{background:#ece1d9;display:flex;height:11px;margin-top:4px;border-radius:2px}.bar span{background:#ad4643;border-radius:2px}td:last-child{width:30%}aside{border-left:4px solid #b57522;background:#f4ecdb;padding:12px 18px;margin:18px 0}footer{border-top:1px solid #789590;padding-top:12px;margin-top:17px}a{color:inherit}small{display:block}strong{font-weight:700}
</style><main><header><span>港學薈　/　小一派位研究</span><label>36 個住址校網　·　2026.12.16</label></header>
<h1>2025 年小一統一派位<br>乙部每 100 人，約 23 人未獲派首三</h1>
<p>36 網合計，乙部首三比例由 2024 年的 82.0% 降至 2025 年的 77.4%。其中 29 個校網的首三比例較前一年低。兩屆分母分別為 16,879 人及 17,088 人。</p>
<div class="line stats">${["首三志願", "第四至十", "第十一及後"].map((s, i) => `<div>${s}<b>${p((total(2025)[i + 1] * 100) / 17088)}</b>${total(2025)[i + 1].toLocaleString("en")} 人</div>`).join("")}</div>
<h2>40 網和 91 網的首三比例相近，再看第十一及後</h2>
<table><thead><tr><th>2025 年</th><th>乙部人數</th><th>首三</th><th>第四至十</th><th>第十一及後 · 佔乙部</th></tr></thead>
<tbody>${groups.map((r) => `<tr><th>${r.net} 網</th><td>${r.n.toLocaleString("en")}</td><td>${r.a}（${p(r.first)}）</td><td>${r.b}</td><td class="sub"><b>${r.c}（${p(r.last)}）</b><div class="bar"><span style="width:${r.last * 4}%"></span></div></td></tr>`).join("")}</tbody></table>
<small>圖條範圍 0–25%。選取四網作例子，按本網乙部獲派人數計算。</small>
<aside>假如只看首三，40 網和 91 網相差約 0.6 個百分點。再看第十一及後，兩網相差約 9.2 個百分點。填表前，先試走一次第四至第十志願學校的接送路線。</aside>
<small>資料來源　教育局《小一入學報告書》${meta.sources
      .filter((s) => [2024, 2025].includes(s.year))
      .map((s) => `<a href="${s.url}">${s.year}</a>`)
      .join(
        "、",
      )} 年度附錄五（甲），第 31–32 頁。<br>只計住址校網乙部，不含自行或甲部。首三合併統計，無法推算某校首選機會。<br>各項比例分別四捨五入至一位小數。2026 年全港公報未列逐網數字。</small>
<footer><b>港學薈整理</b><a href="https://hkschool.guide/${locale === "tc" ? "" : "cn/"}lists/p1-allocation-2025">hkschool.guide/${locale === "tc" ? "" : "cn/"}lists/p1-allocation-2025</a></footer></main></html>`;
    await page.setContent(t(html));
    const height = await page.$eval("main", (el) => el.offsetHeight);
    console.log(locale, height);
    assert(height <= 1130);
    await page.screenshot({ path: base + ".png" });
  }
} finally {
  await browser.close();
}

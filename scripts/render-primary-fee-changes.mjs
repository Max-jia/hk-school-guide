import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import puppeteer from "puppeteer-core";
import * as opencc from "opencc-js";
const sc = opencc.Converter({ from: "hk", to: "cn" });
const { rows, dss, profiles } = JSON.parse(
  readFileSync("src/content/primary-fee-history.json", "utf8"),
);
const years = ["2022/23", "2023/24", "2024/25", "2025/26", "2026/27"];
const fmt = (v) => v.toLocaleString("en-US");
const modes = ["已核對", "僅供參考", "不計算"];
const mode = (c) => (!c ? 2 : c.reference ? 1 : 0);
const ids = [...new Set(rows.map((r) => r.id))];
assert.equal(ids.length, 93);
assert.equal(rows.filter((r) => r.kind === "直資").length, 21);
assert.equal(new Set(rows.map((r) => r.id + r.unit)).size, 95);
assert.deepEqual(
  modes.map((_, i) => rows.filter((r) => mode(r.changes[3]) === i).length),
  [61, 12, 22],
);
assert.equal(
  rows.filter((r) => mode(r.changes[3]) === 0 && r.changes[3].delta > 0).length,
  43,
);
assert.equal(
  rows.filter((r) => r.kind === "私立" && mode(r.changes[3]) === 0).length,
  40,
);
assert.equal(
  rows.filter((r) => mode(r.changes[3]) === 0 && r.changes[3].delta === 0).length,
  18,
);
for (const r of rows) {
  assert.equal(r.cells.length, 5);
  assert.equal(r.changes.length, 4);
  r.changes.forEach((c, i) => {
    const [a, s] = r.cells[i],
      [b, t] = r.cells[i + 1];
    if (!a || !b || t === "現行價") return assert.equal(c, null);
    assert.equal(c.delta, b - a);
    assert.equal(c.pct, Number(((100 * (b - a)) / a).toFixed(2)));
    assert.equal(
      c.reference,
      [s, t].some((v) => ["概覽", "存檔參考"].includes(v)),
    );
  });
}
assert.equal(rows.filter((r) => r.span).length, 49);
assert.equal(
  rows.filter((r) => r.span?.delta > 0 && r.kind === "直資").length,
  16,
);
const checked = rows.filter((r) => mode(r.changes[3]) === 0);
const raised = checked.filter((r) => r.changes[3].delta > 0).length;
const reference = rows.filter((r) => mode(r.changes[3]) === 1).length;
const sample = ["115207", "571504", "510777", "540234", "543560", "553190"].map(
  (id) => rows.find((r) => r.id === id),
);
const maximum = Math.max(...sample.map((r) => r.changes[3].delta));
const header = [
  "學校編號",
  "學校",
  "校部",
  "類別",
  ...years.flatMap((y, j) => [
    y + " 小一學費（港元）",
    y + " 依據",
    y + " 原件",
    ...(j
      ? [y + " 按年差額（港元）", y + " 按年升跌（%）", y + " 核實情況"]
      : []),
  ]),
  "2022/23至2026/27同級差額（港元）",
  "四年累計變化（%）",
  "首尾兩年依據",
  "備註",
  "證書生效日（日.月.年）",
  "證書年費（港元，未必適用於本學年）",
  "教育局證書",
  "校方補充資料",
  "2026學校詳情",
  ...years.map((y) => y + " 概覽資料表"),
  "其他核對原件",
];
const records = rows.map((r) => [
  r.id,
  r.name,
  r.unit,
  r.kind,
  ...r.cells.flatMap(([fee, s, url], j) => {
    const c = r.changes[j - 1];
    return [
      s === "現行價" ? "" : fee,
      s === "現行價" ? "證書金額是否適用於本學年待核" : s.replace("校網", "校方"),
      url,
      ...(j ? [c?.delta, c?.pct.toFixed(2), modes[mode(c)]] : []),
    ];
  }),
  r.span?.delta,
  r.span?.pct.toFixed(2),
  modes[mode(r.span)],
  r.note,
  r.date,
  r.cert,
  "https://applications.edb.gov.hk/schoolsearch/schoolfee/" + r.id + ".pdf",
  r.more,
  r.profile,
  ...profiles,
  r.extra,
]);
mkdirSync("public/data", { recursive: true });
const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 800, height: 1130, deviceScaleFactor: 2 });
  for (const locale of ["tc", "sc"]) {
    const t = (v) => (locale === "tc" ? v : sc(v));
    const base = "public/data/primary-fee-changes-" + locale;
    const csv = [header, ...records].map((line) => {
      assert.equal(line.length, header.length);
      return line
        .map((x) => {
          const s = String(x ?? "");
          return (
            '"' +
            (s.startsWith("https://") ? s : t(s)).replaceAll('"', '""') +
            '"'
          );
        })
        .join(",");
    });
    writeFileSync(base + ".csv", "\uFEFF" + csv.join("\r\n") + "\r\n");
    const html = `<!DOCTYPE html><html lang="${locale === "tc" ? "zh-HK" : "zh-Hans"}"><meta charset="utf-8">
 <style>
 @page{size:800px 1130px;margin:0}*{box-sizing:border-box}body{margin:0;font:18px/1.6 "PingFang HK","Noto Sans CJK TC",sans-serif;color:#153d3a;background:#faf8f1;font-variant-numeric:tabular-nums}
 main{padding:42px 50px;height:1130px;display:flex;flex-direction:column;justify-content:space-between}
 h1{font:bold 42px/1.32 "Songti TC","Noto Serif CJK TC",serif;margin:0}header,footer{display:flex;justify-content:space-between;align-items:center;font-weight:600}header{border-bottom:2px solid #296058;padding-bottom:12px}footer{border-top:1px solid #90a59d;padding-top:15px;font-size:16px}
 p{margin:0}h2{margin:0;font-size:22px}table{border-collapse:collapse;width:100%;font-size:17px}th,td{text-align:right;padding:10px 0;border-bottom:1px solid #ccdad4}th:first-child{text-align:left}thead{font-size:16px;color:#486967}td:nth-child(4){width:112px;font-weight:600}i{height:5px;display:block;background:#24786a;margin:3px 0 0 auto}aside{border-left:5px solid #2b776a;background:#e6f0eb;padding:13px 20px}small{font-size:15px;color:#46615e}a{color:inherit;text-underline-offset:3px}
 </style>
 <main><header><span>港學薈　/　小學學費研究</span><span>2026/27　·　2026.12.16</span></header>
 <h1>直資及私立小學<br>今年入讀小一，多付多少學費？</h1>
 <p>陸慶濤和男拔附小都加了約4%。看全年開支，陸慶濤多付560元，男拔附小多付2,440元，相差1,880元。</p>
 <div><h2>六所學校的小一全年學費（港元）</h2>
 <table><thead><tr><th>學校</th><th>2025/26</th><th>2026/27</th><th>多付金額</th><th>升幅</th></tr></thead><tbody>
 ${sample.map((r) => `<tr><th><a href="${r.cells[4][2]}">${r.name}</a></th><td>${fmt(r.cells[3][0])}</td><td>${fmt(r.cells[4][0])}</td><td>+${fmt(r.changes[3].delta)}<i style="width:${(100 * r.changes[3].delta) / maximum}%"></i></td><td>${r.changes[3].pct.toFixed(2)}%</td></tr>`).join("")}
 </tbody></table><small>橫條按每年多付金額繪製。只計同校同課程本地生學費，不含建校費及其他支出。</small></div>
 <aside><strong>做六年預算，要查各年級收費</strong><br>優才今年小一至二35,310元，小三至四37,510元，小五至六39,600元。按現價合計224,840元，直接用小一乘六會少算12,980元。</aside>
 <p>全港21所直資、72所私立小學，分校部共95項。${checked.length}項已核對，當中${raised}項加費、${checked.length - raised}項持平。另${reference}項僅供參考，${rows.length - checked.length - reference}項未能比較。直資21所均有兩年數據，私立核實${checked.filter((r) => r.kind === "私立").length}項，不能推算全港私校加幅。</p>
 <small>資料來源　教育局<a href="${dss}">直資學費表</a>及收費證明書、家校會《小學概覽》、校方通告及存檔。<br>上年原件　${sample.map((r) => `<a href="${r.cells[3][2]}">${r.name.replace("保良局", "").replace("拔萃男書院附屬小學", "男拔附小").replace("港大同學會小學", "港同")}</a>`).join("、")}</small>
 <footer><span>港學薈整理</span><a href="https://hkschool.guide/${locale === "sc" ? "cn/" : ""}lists/primary-fee-changes">hkschool.guide/${locale === "sc" ? "cn/" : ""}lists/primary-fee-changes</a></footer></main></html>`;
    await page.setContent(t(html), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(
        () =>
          document.body.scrollHeight <= 1130 &&
          document.body.scrollWidth <= 800 &&
          document.querySelector("footer").getBoundingClientRect().bottom <=
            1110,
      ),
    );
    await page.screenshot({ path: base + ".png" });
    await page.pdf({
      path: base + ".pdf",
      preferCSSPageSize: true,
      printBackground: true,
    });
    console.log(base, records.length);
  }
} finally {
  await browser.close();
}

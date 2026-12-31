import assert from "node:assert/strict";

const number = (v) => v.toLocaleString("en-US");
const rate = (count, total) => ((100 * count) / total).toFixed(1) + "%";
const ratio = (count, total) =>
  `${number(count)}/${number(total)}（${rate(count, total)}）`;
const years = [2024, 2025];
const labels = ["首三志願", "第四至十志願", "第十一志願及後"];

const style = `
@page {size: A4; margin:0}
* {box-sizing:border-box}
body {margin:0; color:#163e39; font:16px/1.5 "PingFang HK", "Noto Sans CJK TC", sans-serif; font-variant-numeric:tabular-nums}
:lang(zh-Hans) {font-family:"PingFang SC","Noto Sans CJK SC",sans-serif}
a {color:inherit;text-decoration-thickness:1px;text-underline-offset:3px}
article {width:210mm;height:296.8mm;background:#fcfbf7;display:flex;flex-direction:column;padding:34px 40px 29px;break-after:page;break-inside:avoid}
article:last-of-type {break-after:auto}
header, footer, .row {display:flex;justify-content:space-between;align-items:center}
header {font-size:15px;letter-spacing:0.5px;border-top:4px solid #17584f;padding-top:12px}
header b {font-size:18px}
header span {color:#4d6a65}
h1,h2,h3,p {margin:0}
h1,h2 {font-size:34px;line-height:1.25;letter-spacing:-.6px;margin:22px 0 8px}
p {line-height:1.6}
footer {border-top:1px solid #a6bbb5;padding-top:11px;margin-top:12px;font-size:14px}
footer a {text-decoration:none}
footer span {font-weight:600}
.sources {font-size:14px;line-height:1.55;color:#415955;margin-top:auto}
.sources a {color:#17584f}
.overview {padding:20px 24px;background:#114d45;color:white;border-radius:13px;margin:18px 0 15px}
.overview h3 {font-size:19px;letter-spacing:.5px}
.overview .row b {font-size:20px}
.year {padding:19px 23px 17px;border:1px solid #bfd2ca;border-radius:12px;background:white;margin:0 0 14px}
.year .row {font-size:18px}
.year h3 {font-size:19px}
.bar {height:11px;display:flex;gap:2px;overflow:hidden;border-radius:4px;margin:15px 0 12px}
.parts {display:grid;grid-template-columns:1.12fr 1fr 1fr;column-gap:12px}
.parts b {display:block;font-size:18px;margin-top:3px;white-space:nowrap}
.parts i {display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}
.parts div:nth-child(1) b {color:#116054}
.parts div:nth-child(3) b {color:#933d35}
.overview .parts div b {color:white}
.overview .parts div,.overview .row {color:#e0f2ea}
.overview h3,.overview .row b {color:white}
.overview .bar span:first-child,.overview .parts div:first-child i {background:#71d5bb!important}
.overview .bar span:last-child,.overview .parts div:last-child i {background:#f59880!important}
.note {font-size:16px;border-left:4px solid #b67d30;padding:13px 17px;background:#f7f0df;line-height:1.6}
.note strong {color:#7d5113}
nav {margin:22px 0 18px}
nav h3 {font-size:19px;margin-bottom:10px}
nav div {display:grid;grid-template-columns:repeat(2,1fr);gap:6px 32px}
nav a {display:flex;justify-content:space-between;border-bottom:1px solid #bfd1c9;padding:10px 3px;text-decoration:none}
nav small {font-size:14px;color:#45655d}
.guide {font-size:16px;color:#3f5b55}
table {border-collapse:collapse;table-layout:fixed;width:100%;margin:17px 0;font-size:15px}
thead {color:white;background:#17554c}
th,td {text-align:center;white-space:nowrap;padding:0 2px}
thead th {font-size:15px;height:43px}
thead th:first-child {width:18%}
thead th:nth-child(2) {width:13%}
tbody {background:white;border-bottom:1px solid #a8bfb7;break-inside:avoid}
tbody:nth-child(odd) {background:#eaf2ed}
tbody tr {height:50px}
tbody tr+tr {border-top:1px solid #dbe5df}
tbody th {font-weight:400}
tbody th b {font-size:16px;margin-right:6px}
td:nth-child(3) {font-weight:700;color:#07594c}
td:last-child {color:#863e31}
h2 span {font-size:21px;font-weight:500;color:#526e65;margin-left:13px}
`;

// Keep the PDF independent of the short social image. The text in each
// record must still identify the net and year after extraction from the PDF.
export function reportHtml({ locale, t, rows, total, sources }) {
  const home = `https://hkschool.guide/${locale === "sc" ? "cn/" : ""}lists/p1-allocation-2025`;
  const nets = [...new Set(rows.map((r) => r.net))].sort((a, b) => a - b);
  assert.equal(nets.length, 36);
  assert.equal(rows.length, 72);
  const get = (net, year) => {
    const r = rows.find((x) => x.net === net && x.year === year);
    assert(r && r.n > 0 && r.n === r.a + r.b + r.c);
    return r;
  };
  const groups = Array.from({ length: 6 }, (_, i) =>
    nets.slice(6 * i, 6 * i + 6),
  );
  const range = (group) => `${group[0]}–${group.at(-1)} 網`;
  const header = (part) =>
    `<header><b>港學薈　/　小一統一派位</b><span>2024、2025 年　·　${part}</span></header>`;
  // The appendix starts on PDF page 33. Net 62 begins on page 34.
  const end = (
    i,
  ) => `<div class="sources">教育局《小一入學報告書》附錄五（甲），第 31–32 頁　${years
    .map((y) => {
      const url = sources.find((s) => s.year === y).url;
      return `<a href="${url}#page=${i >= 5 ? 34 : 33}">${y} 年原表</a>`;
    })
    .join(
      "　",
    )}<br>按年報人數計算，比例四捨五入至小數點後一位，合計或略有出入。核對日期 2026.12.31</div>
  <footer><a href="${home}">${home.slice(8)}</a>${i === 1 ? "<span>港學薈整理</span>" : '<a href="#summary">返回合計與目錄 ↑</a>'}<span>${i} / 7</span></footer>`;

  function annual(year) {
    const [n, ...counts] = total(year);
    const colors = ["#167266", "#e8b75d", "#b95040"];
    return `<section class="${year === 2025 ? "overview" : "year"}">
      <div class="row"><h3>${year} 年 · 36 網合計</h3><span>乙部獲派 <b>${number(n)}</b> 人</span></div>
      <div class="bar" aria-hidden="true">${counts.map((v, i) => `<span style="flex:${v};background:${colors[i]}"></span>`).join("")}</div>
      <div class="parts">${counts.map((v, i) => `<div><i style="background:${colors[i]}"></i>${labels[i]}<b>${ratio(v, n)}</b></div>`).join("")}</div>
    </section>`;
  }

  const [all24, first24] = total(2024);
  const [all25, first25] = total(2025);
  const summary = `<article id="summary">
    ${header("乙部合計")}
    <h1>全港 36 個住址校網合計</h1>
    <p>36 網乙部首三志願比例由 2024 年的 ${rate(first24, all24)} 降至 2025 年的 ${rate(first25, all25)}，有 29 個校網下跌。<br>2025 年共有 ${number(all25 - first25)} 人獲派第四志願或以後，佔 ${number(all25)} 人的 ${rate(all25 - first25, all25)}，即每 100 人約 23 人。</p>
    ${annual(2025)}${annual(2024)}
    <aside class="note"><strong>分母怎樣算？</strong>　只把年報列出的 36 個住址校網乙部獲派人數相加，不包括自行分配或甲部。2025 年的合計數與<a href="https://www.info.gov.hk/gia/general/202505/30/P2025053000230.htm">政府新聞公報</a>的全港乙部人數有別。</aside>
    <nav><h3>點選校網編號，查兩年結果</h3><div>${groups.map((g, i) => `<a href="#group-${i}"><b>${g.join("、")} 網</b><small>第 ${i + 2} 頁 →</small></a>`).join("")}</div></nav>
    <p class="guide"><b>能算出某所小學的第一志願獲派率嗎？</b><br>年報把第一至第三志願合併統計，沒有列出多少孩子把某所小學排在乙部第一位，也沒有列出其中多少人獲派該校。單靠這份表，算不出單校首選獲派率。</p>
    ${end(1)}</article>`;

  function record(net, year) {
    const { n, a, b, c } = get(net, year);
    return `<tr><th scope="row"><b>${net} 網</b> ${year} 年</th><td>${number(n)} 人</td>${[a, b, c].map((v) => `<td>${ratio(v, n)}</td>`).join("")}</tr>`;
  }
  const top = (net, year) => {
    const r = get(net, year);
    return ratio(r.a, r.n);
  };
  const later = (net, year) => {
    const r = get(net, year);
    return ratio(r.c, r.n);
  };
  const difference = (a, b) => Math.abs(a - b).toFixed(1);
  const diff = (net) => difference(get(net, 2025).first, get(net, 2024).first);
  const notes = [
    `<strong>看兩年變化</strong>　11 網獲派首三志願的比例，2024 年為 ${top(11, 2024)}，2025 年為 ${top(11, 2025)}。首三人數只差 ${get(11, 2024).a - get(11, 2025).a} 人，但乙部總人數增加了 ${get(11, 2025).n - get(11, 2024).n} 人，首三比例下降約 ${diff(11)} 個百分點。`,
    `<strong>41 網</strong>　2024 年乙部獲派首三志願的有 ${top(41, 2024)}。41 網 2025 年乙部獲派首三志願的有 ${top(41, 2025)}，比例下降約 ${diff(41)} 個百分點。這兩個比例都不能用來估算某校的首選獲派率。`,
    `<strong>48 網</strong>　2025 年乙部獲派第四志願及以後的共有 ${get(48, 2025).b + get(48, 2025).c} 人，其中 ${get(48, 2025).b} 人獲派第四至十志願，${get(48, 2025).c} 人獲派第十一志願及後。填表前，不妨實地走一次第四至十志願學校的上學路線。`,
    `<strong>72 網</strong>　2025 年乙部獲派第十一志願及後的有 ${later(72, 2025)}。年報沒有按填報學校數目分組，無法算出只填十所的家庭有多少未獲派所填學校。`,
    `<strong>83 網</strong>　2025 年乙部只有 ${get(83, 2025).n} 人。雖然全部獲派首三志願，年報沒有列出其中多少人獲派第一志願。這一屆每人佔 20 個百分點，不能用這個比例預測下一屆。`,
    `<strong>91 網與 40 網</strong>　2025 年兩網的乙部首三比例只差約 ${difference(get(91, 2025).first, get(40, 2025).first)} 個百分點。再看第十一志願及後，91 網為 ${later(91, 2025)}，<a href="#group-1">40 網</a>為 ${later(40, 2025)}，相差約 ${difference(get(91, 2025).last, get(40, 2025).last)} 個百分點。`,
  ];
  const pages = groups.map(
    (group, i) => `<article id="group-${i}">
    ${header("逐網明細")}
    <h2>乙部獲派結果<span>${range(group)}</span></h2>
    <p class="guide">每組志願均列出獲派人數／該網當年乙部獲派總人數（比例）。三組人數相加等於該行總人數。</p>
    <table><thead><tr>${["校網 · 年度", "乙部總人數", ...labels].map((l) => `<th scope="col">${l}</th>`).join("")}</tr></thead>
    ${group.map((net) => `<tbody>${years.map((y) => record(net, y)).join("")}</tbody>`).join("")}</table>
    <aside class="note">${notes[i]}</aside>${end(i + 2)}</article>`,
  );
  return `<!DOCTYPE html><html lang="${locale === "sc" ? "zh-Hans" : "zh-HK"}"><head><meta charset="utf-8"><title>${t("小一統一派位乙部｜2024、2025 年 36 網合計與逐網明細｜港學薈")}</title><style>${style}</style></head><body>${t(summary + pages.join(""))}</body></html>`;
}

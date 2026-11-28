/* eslint-disable @typescript-eslint/no-require-imports -- Node build step. */
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const os = require("node:os");

const stages = [
  ["KG_REPORTS", "幼稚园", "#193f37", "#c5dfb1"],
  ["PS_REPORTS", "小学", "#203e56", "#b8d6ed"],
  ["SS_REPORTS", "中学", "#453753", "#e1c4db"],
];

function escape(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function writeChanged(file, data) {
  if (!fs.existsSync(file) || !fs.readFileSync(file).equals(Buffer.from(data))) fs.writeFileSync(file, data);
}

function coverSvg(name, stage, grade, locale, bg, accent, L) {
  const font = locale === "tc" ? "Noto Sans HK" : "Noto Sans SC";
  const chars = Array.from(name);
  const size = Math.min(92, Math.floor(1064 / Math.min(chars.length, 16)));
  const lines = [];
  let line = "";
  for (const token of name.match(/[A-Za-z0-9-]+|./gu) || []) {
    if (line && (line + token).length * size > 1064) {
      lines.push(line.trim());
      line = "";
    }
    line += token;
  }
  if (line.trim()) lines.push(line.trim());
  const title = lines.map((s,i) => '<text x="68" y="'+(342+(i-(lines.length-1)/2)*(size+14))+'" font-size="'+size+'" font-weight="700">'+escape(s)+'</text>').join("");
  return '<svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img"><title>'+escape(name+" · "+stage+" · "+grade)+'</title><rect width="1200" height="630" fill="'+bg+'"/><g font-family="'+font+', sans-serif" fill="#ffffff"><text x="68" y="100" font-size="39">'+escape(stage)+'</text><text x="1132" y="100" text-anchor="end" font-size="39" fill="'+accent+'">'+escape(grade)+'</text><path d="M68 142H1132 M68 495H1132" stroke="'+accent+'" opacity=".65" stroke-width="2"/>'+title+'<text x="68" y="568" font-size="36">'+L("港学荟",locale)+'</text><text x="1132" y="568" text-anchor="end" font-size="34">'+L("深度择校报告",locale)+'</text></g></svg>';
}

module.exports = async function buildReportCovers(root) {
  const { L } = require("../src/lib/i18n.ts");
  const { reportCoverIdentity } = require("../src/lib/report-html.ts");
  const { reportGradeScope } = require("../src/lib/public-school-report.ts");
  const content = path.join(root, "src/content");
  const meta = JSON.parse(fs.readFileSync(path.join(content, "report-meta.json")));
  const covers = path.join(root, "public/covers");
  const dir = path.join(covers, "reports");
  fs.mkdirSync(dir, { recursive: true });
  const cache = fs.mkdtempSync(path.join(os.tmpdir(), "hk-report-fonts-"));
  const config = path.join(cache, "fonts.conf");
  fs.writeFileSync(config, '<fontconfig><dir>'+escape(path.join(root,"public/fonts"))+'</dir><cachedir>'+escape(cache)+'</cachedir></fontconfig>');
  process.env.FONTCONFIG_FILE = config;
  const sharp = require("sharp");
  const manifest = {};
  for (const locale of ["tc", "sc"]) {
    for (const [key, stage, bg, accent] of stages) {
      for (const row of meta[key]) {
        const report = JSON.parse(fs.readFileSync(path.join(content, "reports", row.c + ".json")));
        const { title, tierGrade } = reportCoverIdentity(report.hero);
        if (!title) throw new Error("Missing report title: " + row.c);
        const scope = reportGradeScope(row.c);
        const rating = scope === "archive" ? "历史档案" : scope === "group" ? "品牌总览" + (tierGrade ? " · "+tierGrade : "") :
          tierGrade && key !== "SS_REPORTS" ? "平台评级 " + tierGrade : "平台评级暂缓";
        const name = L(title, locale);
        const label = L(rating, locale);
        const svg = coverSvg(name, L(stage+"报告", locale), label, locale, bg, accent, L);
        const file = path.join(dir, row.c+"-"+locale);
        const oldSvg = fs.existsSync(file+".svg") && fs.readFileSync(file+".svg","utf8");
        if (oldSvg !== svg || !fs.existsSync(file+".png")) {
          const png = await sharp(Buffer.from(svg)).png().toBuffer();
          writeChanged(file+".png", png);
          writeChanged(file+".svg", svg);
        }
        if (locale === "tc") {
          writeChanged(path.join(covers,row.c+".svg"), svg);
          for (const ext of ["png","jpg"]) {
            const legacy = path.join(covers,row.c+"."+ext);
            if (!fs.existsSync(legacy)) continue;
            const png = fs.readFileSync(file+".png");
            writeChanged(legacy, ext === "jpg" ? await sharp(png).jpeg().toBuffer() : png);
          }
        }
        (manifest[row.c] ||= {})[locale] = { name, label: L(stage+"报告", locale)+" · "+label, version:crypto.createHash("sha256").update(svg).digest("hex").slice(0,12) };
      }
    }
  }
  writeChanged(path.join(content,"generated/report-covers.json"), JSON.stringify(manifest,null,2)+"\n");
};

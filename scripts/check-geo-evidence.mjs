/** After next build, inspect actual non-script HTML in both languages. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const app = ".next/server/app";
const data = id => JSON.parse(fs.readFileSync("src/content/" + id + ".json", "utf8"));
const kg = data("kg-closures-vacancies").schools;
const ss = data("secondary-emi-dse-2026");
const primary = data("selection-primary");
const fee = data("primary-fee-history").rows;
const nets = data("p1-nets").nets;
const partB = data("p1-allocation-history").netResultsByYear;
const expected = new Map(nets.flatMap(n => n.schools.map(x => [x.no, n.net])));
const vs = { Y: ["有空缺","有空缺"], N:["已額滿","已额满"], P:["正處理候補","正处理候补"] };
const read = file => fs.readFileSync(file, "utf8").split("<script>self.__next_f.push(")[0];
const page = url => read(path.join(app, (url === "/" ? "index" : url) + ".html"));
const origins = new Set();
const results = [];
const num = text => text.replace(/<[^>]*>/g," ").match(/\d+(?:[.,]\d+)?/g) ?? [];
const first = new Map();
const links = new Set();
const target = new Map();
const fallback = new Set();
const parentGuides = new Map([
  ["net40-ranking", "part-b"],
  ["primary-net-31-analysis", "part-b"],
  ["primary-net-12-analysis", "part-b"],
  ["primary-net-34-analysis", "part-b"],
  ["primary-net-62-analysis", "part-b"],
  ["primary-net-95-analysis", "part-b"],
  ["p1-central-allocation-form-2027", "compare-31-41"],
  ["kowloon-city-secondary-dse-english-medium", "math-groups"],
  ["wan-chai-secondary-dse-english-medium", "math-groups"],
  ["central-western-secondary-dse-english-medium", "math-groups"],
  ["secondary-language-guide", "math-by-grade"],
  ["sham-shui-po-secondary-dse-english-medium", "math-groups"],
  ["secondary-central-allocation-guide", "cross-net"],
  ["hk-school-net-diy-analysis", "moving"],
  ["primary-net-41-analysis", "address-41"],
  ["primary-net-91-analysis", "fourth-choice"],
  ["p1-scoring-guide", "odds"],
  ["hong-kong-primary-school-fees-2026-27", "grade-fees"],
  ["k1-late-application-2027-28", "status-p"],
  ["kg-waitlist-transfer-guide", "hold-place"],
]);
for (const [i,prefix] of ["","/cn"].entries()) {
  const groups = {kg:0,primary:0,secondary:0,primaryNet:0,primaryFee:0,articles:0,sourced:0,reports:0,refLinks:0};
  const rows = new Map();
  for (const [dir,id] of [["schools","school-evidence"],["reports","report-evidence"],["blog","article-answer-capsule"]]) {
    const base = path.join(app, prefix, dir);
    for (const rel of fs.readdirSync(base,{recursive:true}).filter(x => x.endsWith(".html"))) {
      const html = read(path.join(base,rel));
      const url = prefix + "/" + dir + "/" + rel.slice(0,-5);
      if (dir === "reports" && html.includes('href="#report-source-title"')) {
        assert.equal(html.split('id="report-source-title"').length,2,url);
        groups.refLinks++;
      }
      const block = html.match(new RegExp('<section id="' + id + '".*?</section>',"s"))?.[0];
      if (!block) continue;
      assert.equal(html.split('id="'+id+'"').length,2,url);
      assert.ok(html.includes('href="https://hkschool.guide'+url+'"'),url);
      assert.ok(block.includes('href="#'+id+'"'),url);
      assert.ok(!/undefined|NaN|object Object/.test(block),url);
      const refs = [...block.matchAll(/href="([^"]+)"/g)].map(m => m[1].replaceAll("&amp;","&"));
      for (const href of refs) {
        if (href.startsWith("/")) {
          assert.equal(href.startsWith("/cn/"),!!prefix,href);
          links.add(href);
        } else if (href[0] !== "#") {
          assert.match(href,/^https?:\/\//i,url + " " + href);
          origins.add(href);
        }
      }
      for(const match of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs))JSON.parse(match[1]);
      const key = url.slice(prefix.length);
      if(!prefix)first.set(key, {n:num(block),refs});
      else {
        const old=first.get(key);
        assert.ok(old,key);
        assert.deepEqual(refs.map(x=>x.replace(/^\/cn\//,"/")),old.refs,key);
        if(dir!=="blog" || block.includes("年報附錄") || block.includes("年报附录") || block.includes("中学概览"))assert.deepEqual(num(block),old.n,key);
      }
      if(dir==="schools") {
        rows.set(rel.slice(0,-5),block);
        if(rel.startsWith("kindergarten/"))groups.kg++;
        if(rel.startsWith("secondary/"))groups.secondary++;
        if(rel.startsWith("primary/")){
          groups.primary++;
          if(block.includes("#net-"))groups.primaryNet++;
          if(block.includes("#fee-"))groups.primaryFee++;
        }
      }
      if(dir==="blog"){
        groups.articles++;
        if(refs.some(h=>/^https?:/.test(h)))groups.sourced++;
      }
      if(dir==="reports")groups.reports++;
    }
  }
  for(const s of kg){
    const b=rows.get("kindergarten/"+s.profileSlug);
    assert.ok(b?.includes(s.scrn+"）K1 "+vs[s.k1][i]+"、K2 "+vs[s.k2][i]+"、K3 "+vs[s.k3][i]),s.scrn);
  }
  for(const s of ss.schools){
    const b=rows.get("secondary/"+s.slug);
    assert.ok(b?.includes("2027/28") && b.includes("2026/27"),s.name);
    if(s.primaryRefUrl && s.cohort)assert.ok(b.includes(s.primaryRefUrl.replaceAll("&","&amp;")),s.slug);
  }
  const allNets=new Set();
  for(const s of primary.filter(s=>expected.has(s.id))) {
    const n=expected.get(s.id),b=rows.get("primary/"+s.slug);
    assert.equal(s.net,n,s.name);
    assert.ok(b?.includes("#net-"+n+'"'),s.name);
    const r=partB["2025"].find(x=>x.net===Number(n));
    const total=r.homeNetTop3+r.homeNet4to10+r.homeNetBeyond10;
    assert.ok(b.includes(" "+total+" 人")&&b.includes(" "+r.homeNetTop3+" 人"),s.name);
    assert.ok(b.includes("#page="+(Number(n)<62?33:34)+'"'),s.name);
    allNets.add(n);
  }
  assert.equal(allNets.size,36);
  for (const [k,b] of rows) if(k.startsWith("primary/")&&b.includes("#fee-")){
    for(const m of b.matchAll(/#(fee-\d+[-a-z]*)"/g))fallback.add(m[1]);
  }
  assert.equal(fallback.size,fee.length);
  for(const slug of ["canaan","tlps","rcps","mcs","tt"])assert.ok(page(prefix+"/reports/"+slug).includes('id="report-evidence"'),slug);
  for (const [slug, section] of parentGuides) {
    const route = prefix + "/blog/" + slug;
    const html = page(route);
    const answer = html.match(/<section id="article-answer-capsule".*?<\/section>/s)?.[0];
    assert.ok(answer && /href="https:\/\/(?:[a-z0-9-]+\.)*gov\.hk\//i.test(answer), route + " government source");
    assert.ok(html.includes('id="' + section + '"'), route + " section " + section);
    assert.deepEqual(num(answer), first.get("/blog/" + slug).n, route + " bilingual answer figures");
  }
  assert.deepEqual(groups,{kg:701,primary:526,secondary:439,primaryNet:433,primaryFee:93,articles:365,sourced:73,reports:5,refLinks:266});
  results.push(groups);
}
for (const href of links) {
  const [url,id]=href.split("#");
  if(!target.has(url))target.set(url,new Set(Array.from(page(url).matchAll(/\bid="([^"]+)"/g),m=>m[1])));
  if(id)assert.ok(target.get(url).has(id),href);
}
for(const slug of ["primary-fee-changes","kg-closures-vacancies","secondary-emi-dse-2026","p1-allocation-2025"]){
  for(const prefix of ["/lists/","/cn/lists/","/en/datasets/"]){
    const url=prefix+slug,html=page(url);
    const graph=[...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap(m=>{const j=JSON.parse(m[1]);return j["@graph"]??[j]});
    const dataset=graph.find(n=>n["@type"]==="Dataset");
    assert.ok(dataset,url);
    assert.equal(dataset.includedInDataCatalog?.length,2,url);
    assert.ok(dataset.distribution?.length,url);
    for(const file of dataset.distribution)assert.ok(fs.existsSync("public"+new URL(file.contentUrl).pathname),file.contentUrl);
    for(const o of graph.filter(x=>x["@type"]==="Organization"))assert.ok(!o.sameAs?.some(u=>/kaggle|huggingface/.test(u)),url);
  }
}
console.log(JSON.stringify({locales:results,uniqueInternalUrlsIncludingFragments:links.size,distinctExternalUrlsNotLiveChecked:origins.size,feeTargets:fallback.size,validatedDatasetPages:12},null,2));

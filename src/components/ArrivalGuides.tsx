import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ParentFaq, { type ParentQuestion } from "@/components/ParentFaq";
import p1History from "@/content/p1-allocation-history.json";
import secondaryEmiData from "@/content/secondary-emi-dse-2026.json";
import { L } from "@/lib/i18n";
import { buildOgImageUrl } from "@/lib/og-image";
import { SITE_URL } from "@/lib/seo";
import {
  ORGANIZATION_ID,
  breadcrumbJsonLd,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";
import { arrivalRoot, guides, evidence, type Arrival } from "@/lib/arrival-guides";
import { schools, assessment, outcome, psp, ssp, edb, historySource } from "@/lib/school-lists";

const sc = (text: string) => L(text, "sc");
const grid = "my-5 flex flex-wrap gap-x-5 gap-y-2 text-sm";
const card = "my-6 min-w-0 max-w-full rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-card)] p-5";
const tableWrap = "mt-4 w-full max-w-full overflow-x-auto rounded-xl border border-stone-300 bg-white";
const tableCls = "w-full min-w-[480px] border-collapse text-left text-sm";
const thCls = "border-b border-stone-300 bg-stone-50 px-3 py-2.5 font-semibold text-stone-800";
const tdCls = "border-b border-stone-200 px-3 py-2.5 align-top leading-relaxed text-stone-700";
const h = "text-xl leading-snug font-bold";
const href = (url: string, text: string) => (
  <a href={url} className="underline decoration-[var(--p-purple)] underline-offset-4 hover:decoration-2">
    {text}
  </a>
);

const index = {
  title: "内地家庭来港读书｜插班、租房与升学问答",
  lead: "孩子已经在内地上学，先核对插班和学位安排条件。准备升小一，按拟入住屋苑核对门牌、校网和实际可以考虑的小学。",
};

const ARRIVAL_UPDATED_AT = "2026-12-15";

function find(slug: string) {
  return guides.find((g) => g.slug === slug) ?? notFound();
}

export function arrivalMeta(slug = ""): Metadata {
  const { title, lead: description } = slug ? find(slug) : index;
  const url = arrivalRoot + (slug ? "/" + slug : "");
  const ogImage = buildOgImageUrl({
    title,
    badge: "新来港读书问答 · 高才通／插班",
    sub: description,
    meta: `官方政策与校网核对 ${ARRIVAL_UPDATED_AT}`,
    locale: "sc",
  });
  return {
    title,
    description,
    alternates: { canonical: url, languages: { "zh-Hans": url } },
    openGraph: {
      title,
      description,
      url,
      type: slug ? "article" : "website",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

function NetYearTable({ net }: { net: string }) {
  const nNum = Number(net);
  const rows = (["2025", "2024"] as const)
    .map((yr) => {
      const found = p1History.netResultsByYear[yr].find((item) => item.net === nNum);
      if (!found) return null;
      const total = found.homeNetTop3 + found.homeNet4to10 + found.homeNetBeyond10;
      const topPct = total > 0 ? ((found.homeNetTop3 / total) * 100).toFixed(1) : "0.0";
      return { yr, total, ...found, topPct };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  if (!rows.length) return null;

  return (
    <div className={tableWrap}>
      <table className={tableCls}>
        <thead>
          <tr>
            <th className={thCls}>学年（教育局年报附录五）</th>
            <th className={thCls}>乙部获派总人数</th>
            <th className={thCls}>首三志愿获派</th>
            <th className={thCls}>第四至十志愿</th>
            <th className={thCls}>第十一志愿及后</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.yr}>
              <th className={tdCls + " font-semibold"} scope="row">
                {r.yr} 年
              </th>
              <td className={tdCls + " tabular-nums"}>{r.total} 人</td>
              <td className={tdCls + " tabular-nums font-semibold"}>
                {r.homeNetTop3} 人（{r.topPct}%）
              </td>
              <td className={tdCls + " tabular-nums"}>{r.homeNet4to10} 人</td>
              <td className={tdCls + " tabular-nums"}>{r.homeNetBeyond10} 人</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Directory() {
  return (
    <>
      <section className={card}>
        <h2 className={h}>四大主题使用指引与官方工具对接</h2>
        <p className="mt-3 text-sm leading-relaxed text-[var(--p-secondary)]">
          本专区共整理 40 篇聚焦内地及高才通家庭的实战问答：从入境子女学籍界线、18 区租房如何核实真实门牌与校网，到直资私立小学插班测考预算及中学 DSE/IB 成绩口径避坑。所有结论均可直接对接全港工具与教育局原文。
        </p>
        <div className={grid}>
          {href("/cn/tools/school-net-map", "地址/屋苑查36校网地图")}
          {href("/cn/tools/primary-to-secondary-pathways", "135校一条龙/直属/联系升中图谱")}
          {href("/cn/tools/hk-education-cost-calculator", "K1–S6 15年真实学费总账计算机")}
          {href("/cn/tools/s1-discretionary-matcher", "2027/28 中一自行与DSE配对器")}
          {href("/cn/lists/secondary-emi-dse-2026", "全港439校中学语言与DSE透明度")}
        </div>
      </section>
      {["新来港入学手续与学籍", "18区租房与小一校网核对", "小学插班评估与学费预算", "中学课堂语言与升学口径"].map((title, i) => (
        <section key={title} className="my-8">
          <h2 className={h}>{title}</h2>
          <ul className="my-4 grid gap-3">
            {guides
              .filter((g) => (g.area ? 1 : g.primary?.length ? 2 : g.middle?.length ? 3 : 0) === i)
              .map((g) => (
                <li key={g.slug} className="rounded-xl border border-stone-200 bg-white px-4 py-3">
                  <div className="font-semibold">{href(arrivalRoot + "/" + g.slug, g.title)}</div>
                  <p className="mt-1 text-sm text-[var(--p-secondary)]">{g.lead}</p>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function buildGuideFaqs(g: Arrival, nets: string[], hasPs: boolean, hasSs: boolean): ParentQuestion[] {
  const sec = secondaryEmiData.summary;
  if (hasPs) {
    return [
      {
        question: "内地转读香港小学插班，官立/资助与直资/私立最大差别是什么？",
        answer:
          "官立与资助小学免收学费，但插班学位完全视目标年级是否出缺，一般须先按原校成绩与到校评估竞争；直资与私立小学自主招生且全年收取学费，须以教育局最新版《收费证明书》与各年级收费公告为准，不可把小一学费直接乘以六估算高小开支。",
      },
      {
        question: "《小学概览》显示测考零次或英文教学，就不用专门准备插班吗？",
        answer:
          "并非如此。概览的测考栏目仅统计全年全科考试，不涵盖日常单元小测或默书；教学语言亦只作全校概括，部分班别仍可能采用广东话补充讲解或繁体中文应用题，插班前宜向校方确认目标年级的试卷用语与范围。",
      },
      {
        question: "转校同时还要不要核对升中衔接与所属校网？",
        answer:
          "需要。若小学本身具一条龙、直属或联系中学关系，须向校方核实插班生或高年级转入是否同等享有升中保留学位条件；同时可搭配本站「一条龙／直属／联系升中图谱」查看对应中学近年教学语言及实际升学透明度。",
      },
    ];
  }
  if (hasSs) {
    return [
      {
        question: "内地学生看香港中学 DSE 成绩，最容易混淆哪两个口径？",
        answer: `最常混用的是「大学联招取录/意向」与「学士实际入读比例」。按本站对全港 ${sec.totalSchools} 所中学 2026/27 核验，仅 ${sec.degreeEnrolled} 校（${sec.degreeEnrolledPct}%）公开学士实际入读人数或比例，${sec.offerOrIntent} 校列的是取录或升学意向，另有 ${sec.pending} 校尚待补证。`,
      },
      {
        question: "看《中学概览》发现英文教数学，中一至中三一定全英读理科吗？",
        answer:
          "不一定。学校会把全级英文授课科目列在主栏，但按班别或分组教学的科目另列补充栏，部分学校只在个别班别或中三才以英文教授综合科学、物理、化学或生物。申请插班时应按拟入读年级逐科核对授课及考核语言。",
      },
      {
        question: "同一份年报列出不同科目高分科次，能不能相加估算尖子人数？",
        answer:
          "不能直接相加。一名考生可同时报考多科并贡献多个 5 级或以上科次，未按学生去重前无法得出达到特定总分的学生人数或比例。建议对照年报是否单独列明考生总人数及中六毕业生去向表。",
      },
    ];
  }
  if (nets.length > 0) {
    return [
      {
        question: "租房广告写在同一区或同一个地铁站旁，小一校网就一定相同吗？",
        answer:
          "不一定。同一行政区内部往往划分多个小一校网，甚至同一大型屋苑不同期数或相邻街道门牌也可能落在不同校网（如港岛东分 14/16 网、九龙城分 34/35/41 网）。签约前必须用实际门牌与座号在政府地址服务及教育局校网界线中核实。",
      },
      {
        question: "住进指定小一校网，对已经在读小学的孩子申请插班有用吗？",
        answer:
          "校网划分主要用于小一统一派位乙部，与小学二年级至五年级中途插班没有直接绑定。插班仍以目标学校各年级是否有实际空缺、原校成绩及笔试面试表现为主；不过住近校门能大幅减轻每天早晨接送负担。",
      },
      {
        question: "历年乙部首三志愿获派比例能用来预测某所心仪小学的录取机会吗？",
        answer:
          "不能直接预测单校机会。教育局年报附录五（甲）将第一至第三志愿合并公布，未按个别学校披露首选申请人数与派位结果；它主要反映该校网整体供求松紧及第十一志愿后的保底风险。",
      },
    ];
  }
  return [
    {
      question: "高才通或人才计划获批后，应先让孩子退学申请教育局学位支援，还是先联系学校插班？",
      answer:
        "一般建议在保留原校学籍的前提下，先核清目标年级的直资、私立及官津插班安排；切勿未确认香港学位前先行退学。按教育局新来港儿童学位安排支援服务登记表说明，申请支援须符合在香港及其他地方均没有学籍及首次使用的规定，且拒绝已安排学位会视为放弃本次支援。",
    },
    {
      question: "提交教育局学位安排支援登记表后，官方会在几天内联络？",
      answer:
        "按教育局现行说明，区域教育服务处在收妥适用登记表及完整文件后，一般会在三个工作天内联络家长跟进，但这不代表三天内即可指定入读某一特定学校，实际仍视区内公营学校空缺与适龄组别统筹。",
    },
    {
      question: "2027/28 与 2028/29 学年受养人子女申请香港资助专上课程，有什么关键居港年期要求？",
      answer:
        "根据香港政府于 2025 年 7 月 31 日公布的资助专上学额及资助资格新安排（及 JUPAS 官方资格说明），相关人才受养人申请政府资助专上学额在 2027/28 学年设一年过渡安排、自 2028/29 学年起须符合连续居港满两年的指定证明要求，务必在中学选校及规划时一并查核最新文件清单。",
    },
  ];
}

function Guide({ g }: { g: Arrival }) {
  const { addresses, ps, ss, nets, directory, district } = evidence(g);
  const placement = !addresses.length && !ps.length && !ss.length;
  const sec = secondaryEmiData.summary;

  return (
    <>
      {placement && (
        <>
          <section className={card}>
            <h2 className={h}>三条入学与支援通道对比（先分清适用资格）</h2>
            <p className="mt-3 text-sm leading-relaxed">
              直接问学校时，把孩子目前在读年级和目标入学时间写清楚。若考虑申请教育局学位安排支援，先读登记表第一页的资格及次数限制——切忌为了凑资格而过早让孩子退出内地原校学籍。
            </p>
            <div className={tableWrap}>
              <table className={tableCls}>
                <thead>
                  <tr>
                    <th className={thCls}>通道</th>
                    <th className={thCls}>适用家庭</th>
                    <th className={thCls}>学籍与文件关键</th>
                    <th className={thCls}>时间与风险边界</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th className={tdCls + " font-semibold"} scope="row">
                      自行直投直资/私立/官津插班
                    </th>
                    <td className={tdCls}>仍在内地或已抵港、希望锁定特定学校或课程</td>
                    <td className={tdCls}>保留原校学籍即可同步联系；提交最近成绩表、获批受养人签证及身份证明</td>
                    <td className={tdCls}>各校收表月份与评估语言不同；官津小学常年仅视空缺接收</td>
                  </tr>
                  <tr>
                    <th className={tdCls + " font-semibold"} scope="row">
                      教育局新来港学位安排支援
                    </th>
                    <td className={tdCls}>抵港后需统筹公营中小学学位的合资格新来港儿童</td>
                    <td className={tdCls}>须在香港及其他地方均无学籍，且属首次使用该项支援服务</td>
                    <td className={tdCls}>收表后一般 3 个工作天内联络；拒绝已安排学位会视为放弃本次支援</td>
                  </tr>
                  <tr>
                    <th className={tdCls + " font-semibold"} scope="row">
                      全日制启动课程 / 适应课程
                    </th>
                    <td className={tdCls}>需先过渡繁体中文、粤语课堂及英语基础的新来港学生</td>
                    <td className={tdCls}>由教育局及获准开办学校按评估与年级分流安排</td>
                    <td className={tdCls}>启动课程为期六个月，旨在衔接其后主流中学或小学课程</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-4 rounded-xl border border-stone-200 bg-white p-3.5 text-sm leading-relaxed">
              <strong>致电学校参考问法：</strong>
              “孩子目前在内地读___年级，学籍状态为在读，希望于___月到香港上课。按目前情况，贵校该年级是否接受插班登记、评估科目与试卷语言为何？需预先带备哪些证明文件原件？”
            </p>
            <div className={grid}>
              {href(
                "https://www.edb.gov.hk/attachment/tc/student-parents/placement-assistance/about-placement-assistance/placement_assistance_registration_form_nac_c.pdf",
                "新来港儿童适用登记表及区域电话",
              )}
              {href(
                "https://www.edb.gov.hk/sc/student-parents/newly-arrived-children/placement/index.html",
                "教育局新来港儿童入学安排",
              )}
              {href("https://www.hkengage.gov.hk/index.php/zh-CN/faq", "人才服务办公室常见问题")}
              {href("https://www.info.gov.hk/gia/general/202507/31/P2025073100288p.htm", "资助专上学额及居港年期新安排公报")}
              {href("https://web.jupas.edu.hk/en/eligibility/", "JUPAS 2027/2028 受养人资格说明")}
            </div>
          </section>

          <section className={card}>
            <h2 className={h}>抵港升学前五项核心文件与政策边界清单</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
              <li>
                <strong>入境及受养人文件：</strong>核对家长获批人才计划（高才通/优才/专才等）与子女实际受养人签证批准信及逗留期限，不凭获批截图口头替代官方身份证件。
              </li>
              <li>
                <strong>成绩与课程履历：</strong>准备最近两学年加盖原校印章的成绩单、操行评语、课外活动纪录；如拟申请中学英文授科班或 IB/IAL 路线，补充英文科评估与科学实验单元清单。
              </li>
              <li>
                <strong>高年班专上资助过渡线：</strong>若子女将于 2027/28 或 2028/29 升读香港本地大学，必须提前对照学生资助处及 JUPAS 针对受养人的居港过渡规定（2027/28 设一年过渡，2028/29 起须符合两年居港条件）。
              </li>
            </ul>
          </section>
        </>
      )}

      {addresses.length > 0 && (
        <section className={card}>
          <h2 className={h}>先对真实门牌与期数，再确定小一校网</h2>
          <p className="mt-2 text-sm text-[var(--p-secondary)]">
            楼盘广告常用的商圈俗称往往跨越多张校网名单。以下为本专题重点屋苑在政府地址资料库与教育局 2027/28 校网边界比对后的逐项记录：
          </p>
          {addresses.map((e) => (
            <div className="my-4 border-b border-[var(--p-gray-300)] pb-3" key={e.slug}>
              <h3 className="font-semibold">
                {href("/cn/estates/" + e.slug, sc(e.name) + " · " + e.nets.join("/") + "网")}
              </h3>
              <p className="mt-1 text-sm">{sc(e.summary)}</p>
              <p className="mt-1 text-xs text-[var(--p-secondary)]">{sc(e.gap)}</p>
            </div>
          ))}
          <div className={tableWrap}>
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={thCls}>租房核验步骤</th>
                  <th className={thCls}>必须核对什么</th>
                  <th className={thCls}>常见踩坑</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th className={tdCls + " font-semibold"} scope="row">1. 查门牌及期数</th>
                  <td className={tdCls}>看清正式租赁合约中的街道门牌号、期数与座号（如有英文字母一并查）</td>
                  <td className={tdCls}>只看地铁站或项目一期名，忽略二、三期可能跨街跨网</td>
                </tr>
                <tr>
                  <th className={tdCls + " font-semibold"} scope="row">2. 分清小一与插班</th>
                  <td className={tdCls}>小一乙部依实际住址校网；二至六年级插班看目标校实际学位</td>
                  <td className={tdCls}>误以为租入热门网后高年级也可按校网保证分派名校</td>
                </tr>
                <tr>
                  <th className={tdCls + " font-semibold"} scope="row">3. 实测接送与校车</th>
                  <td className={tdCls}>对应不同校网首选与保底学校的早高峰通勤及校车站点</td>
                  <td className={tdCls}>只测第一志愿耗时，一旦跌至第三志愿及后才发现跨区太远</td>
                </tr>
                <tr>
                  <th className={tdCls + " font-semibold"} scope="row">4. 准备住址证明</th>
                  <td className={tdCls}>已加盖厘印租约、差饷单或公共事业账单（按教育局当届要求）</td>
                  <td className={tdCls}>签约延迟或仅用收楼通知书代替实际居住证明</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {nets.map((net) => {
        const { total, top, pct, mid, late } = outcome(net);
        const local = [...schools.values()].filter((s) => s.net === net);
        const linkedCount = local.filter((s) => Boolean(s.route)).length;
        return (
          <section key={net} className={card}>
            <h2 className={h}>{net}网有多少所官津小学与历史派位实况？</h2>
            <p className="mt-3 text-sm leading-relaxed">
              依据 2027 年度自行分配学位名册，{net} 校网共列{" "}
              <strong>{local.length} 所官立及资助小学</strong>（男女校{" "}
              {local.filter((s) => s.sex === "男女").length} 所、男校{" "}
              {local.filter((s) => s.sex === "男").length} 所、女校{" "}
              {local.filter((s) => s.sex === "女").length} 所），其中{" "}
              <strong>{linkedCount} 所</strong> 在《小学概览》明确列出一条龙、直属或联系中学关系。
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              2025 年在该网经统一派位乙部获派的 <strong>{total} 人</strong> 中，
              <strong>{top} 人获派前三志愿（{pct}%）</strong>，{mid} 人获派第四至第十志愿，
              {late} 人获派第十一志愿或以后。历史全网分布不代表单一学校录取率，也不能套用于中途插班。
            </p>
            <NetYearTable net={net} />
            <div className={grid}>
              {href("/cn/lists/primary-net-" + net, `逐校看${net}网课表、测考与升中关系`)}
              {href("/cn/tools/p1-school-net#net-" + net, `查${net}网官津学校名单`)}
              {href("/cn/tools/p1-simulator", "乙部志愿结构模拟")}
              {href("/cn/lists/p1-allocation-2025", "全港36网乙部两年对照表")}
            </div>
          </section>
        );
      })}

      {ps.map((s) => (
        <section className={card} key={s.id}>
          <h2 className={h}>{sc(s.name)}｜插班评估与真实学费核对</h2>
          <p className="mt-2 text-sm">
            {sc(s.kind + " · " + s.sex + "校")} · 教育局学校编号 {s.id} · 教学语言：{sc(s.lang)}
          </p>
          <p className="mt-1 text-sm text-[var(--p-secondary)]">
            {sc(s.address)} · 一般上午 {s.start} 上学
          </p>
          <div className={tableWrap}>
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={thCls}>核查维度</th>
                  <th className={thCls}>2026/27 官方概览记录</th>
                  <th className={thCls}>内地插班家庭实操重点</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th className={tdCls + " font-semibold"} scope="row">小一与高小测考节奏</th>
                  <td className={tdCls}>
                    小一全年全科：{sc(assessment(s))}；小二至六：{sc(assessment(s, 2))}；进展性评估：{sc(s.formative)}
                  </td>
                  <td className={tdCls}>勿将「全年零考试」等同「全学年无默书或单元小测」</td>
                </tr>
                <tr>
                  <th className={tdCls + " font-semibold"} scope="row">官方升中衔接关系</th>
                  <td className={tdCls}>{sc(s.route || "《概览》未列一条龙、直属或联系中学")}</td>
                  <td className={tdCls}>问清高年级插班转入是否满足保留学位最低就读年期</td>
                </tr>
                <tr>
                  <th className={tdCls + " font-semibold"} scope="row">全年学费口径</th>
                  <td className={tdCls}>
                    {s.cert
                      ? `收费证明书列 ${sc(s.cert)}（生效日 ${s.effective}）`
                      : sc(s.fee || "官立／资助免基本学费；核对非标准/杂费栏")}
                  </td>
                  <td className={tdCls}>年中插班或高年级入读须另查学校最新分期及校车午膳</td>
                </tr>
              </tbody>
            </table>
          </div>
          {s.cert && (
            <p className="mt-3 text-sm">
              {href("https://applications.edb.gov.hk/schoolsearch/schoolfee/" + s.id + ".pdf", "查看教育局最新收费证明书 PDF ↗")}
              {!s.fee.replaceAll(",", "").includes(String(s.amount)) &&
                "（注意：《小学概览2026》另列 " + sc(s.fee.replaceAll(")", "）")) + "，做家庭预算请以最新版本收费证明书为准。）"}
            </p>
          )}
        </section>
      ))}

      {ps.length > 0 && (
        <section className={card}>
          <h2 className={h}>内地转读香港小学插班实务｜适应与预算五步核对</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
            <li>
              <strong>窗口与学籍同步：</strong>香港小学插班一般集中在 4–6 月（准备 9 月新学年）及 11–12 月（下学期转入）；在收到香港学校正式书面录取并完成注册前，切勿提前注销内地原校学籍。
            </li>
            <li>
              <strong>三语与试题格式衔接：</strong>除英文科以外，不少香港小学数学应用题以繁体中文或英文命题，科学及常识科多附广东话日常用语与专题汇报；建议提前用同年级样题训练审题与单位表达。
            </li>
            <li>
              <strong>评估制度辨析：</strong>《小学概览》仅列出全年全科考试次数，并未计入平日单元测验、英文默书及专题习作；小一上学期推行进展性评估的学校，高小通常仍恢复常规分科评核。
            </li>
            <li>
              <strong>全口径费用与接送：</strong>直资及私立小学除教育局《收费证明书》核定基本学费外，校服、校车、午膳、课外活动及代办费另按学年公布；若孩子由家中跨区乘校车，须事前向校车队核实具体屋苑站位及开车时间。
            </li>
            <li>
              <strong>多校保底与原件清单：</strong>申请直资、私立或官津插班宜备妥最近两学年成绩表、在学证明、获批受养人签注及推荐函副本；如同期考虑小一叩门或跨网备选，并列至少两所接送半径可负担的保底小学。
            </li>
          </ul>
        </section>
      )}

      {ss.map((s, i) => (
        <section className={card} key={s.id}>
          <h2 className={h}>{sc(s.name)}｜初中授科语言与升学口径拆解</h2>
          <p className="mt-2 text-sm">
            {sc(s.district)} · {sc(s.kind)} · {sc(s.sex)} · 中一核准 {s.classes || "—"} 班
          </p>
          <p className="mt-2 text-sm">
            <strong>《中学概览》列为英文授课科目：</strong>
            {sc(s.en)}
          </p>
          {s.mix !== "-" && (
            <p className="mt-2 text-sm text-[var(--p-secondary)]">
              <strong>按班别/分组或跨年级补充安排：</strong>
              {sc(s.mix)}
            </p>
          )}
          {s.exam && (
            <>
              <h3 className="mt-5 font-semibold">
                官方公开考试与升学记录（{sc(s.exam.cohort)} · 口径：{sc(s.outcomeScope || "见原文")}）
              </h3>
              {s.exam.results.map((r, j) => (
                <p key={j} className="my-2 text-sm leading-relaxed">
                  {sc(r)}
                </p>
              ))}
              <div className={grid}>
                {s.exam.refs.map(([url, label]) => (
                  <span key={url + label}>{href(url.startsWith("/") ? "/cn" + url : url, sc(label))}</span>
                ))}
              </div>
            </>
          )}
          <div className={tableWrap}>
            <table className={tableCls}>
              <thead>
                <tr>
                  <th className={thCls}>全港 {sec.totalSchools} 校官方披露口径对照</th>
                  <th className={thCls}>全港校数占比</th>
                  <th className={thCls}>内地家长读表红线</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th className={tdCls + " font-semibold"} scope="row">学士实际入读人数或比例</th>
                  <td className={tdCls}>{sec.degreeEnrolled} 校（{sec.degreeEnrolledPct}%）</td>
                  <td className={tdCls}>须明确区分仅计本地或兼计海外，及分母为考生抑或毕业生总人数</td>
                </tr>
                <tr>
                  <th className={tdCls + " font-semibold"} scope="row">联招/大学取录（Offers）或意向</th>
                  <td className={tdCls}>{sec.offerOrIntent} 校（22.3%）</td>
                  <td className={tdCls}>同一学生可能获发多份录取或有条件取录，不可直接充当实际入读率</td>
                </tr>
                <tr>
                  <th className={tdCls + " font-semibold"} scope="row">分科成绩、较早届别及待补证</th>
                  <td className={tdCls}>余下 {sec.totalSchools - sec.degreeEnrolled - sec.offerOrIntent} 校（含待补证 {sec.pending} 校）</td>
                  <td className={tdCls}>高分科次不可跨科相加充当高分人数；未见近届年报前勿套用民间估算</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className={grid}>
            {href(ssp + "sch_detail.php?lang_id=2&sch_id=" + s.id, "《中学概览》分科原表及注释")}
            {href("/cn/lists/" + directory[i] + "#s" + s.id, "查看同区中学完整对照")}
            {href("/cn/lists/secondary-emi-dse-2026", "439校语言与DSE透明度报告")}
          </div>
        </section>
      ))}

      {ss.length > 0 && (
        <section className={card}>
          <h2 className={h}>内地转读香港中学实务｜初中分科语言与高中选科衔接</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
            <li>
              <strong>初中与高中的分流门槛：</strong>初中以中文授课或按班组使用英文数学的学校，中四升读高中选修科时可能按校内成绩及英文科表现重新分班；插班前应书面确认中三升中四选修物理、化学、生物、经济等科目的语言及成绩门槛。
            </li>
            <li>
              <strong>科学科实验室适应：</strong>若由内地综合科学转入英文分科物理、化学、生物，除专业词汇外，实验设计、误差分析及英语实验报告往往是初期主要失分点，可提前梳理已学实验单元清单供目标校参考。
            </li>
            <li>
              <strong>受养人专上资助年期核查：</strong>如计划经 DSE 或 IBDP 报读香港政府资助大学学额，务必留意政府公布之受养人居港过渡安排（2027/28 学年设一年过渡期、2028/29 起须符合两年居港规定），并留存整套出入境及在学证明。
            </li>
          </ul>
        </section>
      )}

      <section className="my-7">
        <h2 className={h}>下一步实操与延伸核对入口</h2>
        <p className="mt-3 leading-relaxed">{g.action}</p>
        <div className={grid}>
          {href("/cn/tools/school-net-map", "地址/屋苑查36校网地图")}
          {href("/cn/tools/hk-education-cost-calculator", "15年升学真实学费总账计算器")}
          {href("/cn/tools/primary-to-secondary-pathways", "135校升中衔接路径图谱")}
          {href("/cn/tools/s1-discretionary-matcher", "中一自行分配与DSE配对器")}
          {district && href("/cn/lists/" + district.slug + "-primary-transport", "本区小学接送时间")}
          {href("/cn/tools/admissions-calendar-2027", "2027/28 全学段报名与面试日历")}
          {ps.length > 0 && href(psp, "小学概览 CSV")}
          {nets.length > 0 && href(historySource, "教育局 2025 派位原表")}
          {nets.length > 0 && href(edb, "2027 小一校网名册")}
          {placement && href("/cn/blog/hong-kong-school-transfer-calendar-2027", "中小学插班时间表")}
          {placement && href("/cn/blog/talent-scheme-school-guide", "高才通子女插班系统指南")}
        </div>
      </section>
    </>
  );
}

export default function ArrivalGuides({ slug = "" }: { slug?: string }) {
  const g = slug ? find(slug) : null;
  const { title, lead } = g || index;
  const relPath = "/new-arrivals" + (slug ? "/" + slug : "");
  const pageUrl = `${SITE_URL}${arrivalRoot}${slug ? "/" + slug : ""}`;
  const ev = g ? evidence(g) : null;
  const faqItems: ParentQuestion[] = g
    ? buildGuideFaqs(g, ev!.nets, ev!.ps.length > 0, ev!.ss.length > 0)
    : buildGuideFaqs(
        { slug: "", title: index.title, lead: index.lead, action: "" },
        [],
        false,
        false,
      );

  const schema = jsonLdGraph("sc", [
    {
      ...webPageJsonLd({
        path: relPath,
        title,
        description: lead,
        locale: "sc",
        type: g ? "WebPage" : "CollectionPage",
      }),
      dateModified: ARRIVAL_UPDATED_AT,
    },
    breadcrumbJsonLd(
      relPath,
      g
        ? [
            { name: "首页", path: "/" },
            { name: "来港读书问答", path: "/new-arrivals" },
            { name: title, path: relPath },
          ]
        : [
            { name: "首页", path: "/" },
            { name: "来港读书问答", path: "/new-arrivals" },
          ],
      "sc",
    ),
    ...(g
      ? [
          {
            "@type": "Article",
            "@id": `${pageUrl}#article`,
            headline: title,
            description: lead,
            inLanguage: "zh-Hans",
            datePublished: ARRIVAL_UPDATED_AT,
            dateModified: ARRIVAL_UPDATED_AT,
            mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
            author: { "@id": ORGANIZATION_ID },
            publisher: { "@id": ORGANIZATION_ID },
            isAccessibleForFree: true,
          },
        ]
      : []),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <SiteHeader locale="sc" />
      <main className="mx-auto w-full min-w-0 max-w-3xl px-4 py-9 leading-7 text-[var(--p-fg)] sm:px-8 [overflow-wrap:anywhere]">
        {g ? href(arrivalRoot, "来港读书问答") : href("/cn/lists", "查学校名单")}
        <h1 className="my-5 font-serif text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
        <p className="mb-4 text-xs text-[var(--p-secondary)]">
          资料核对：{ARRIVAL_UPDATED_AT} · 结合香港教育局官方文件、校网边界及《学校概览》整理
        </p>
        <aside
          aria-label="核心结论"
          className="mb-6 rounded-xl border-l-4 border-[var(--p-purple)] bg-purple-50/60 p-4 text-sm leading-relaxed text-[var(--p-fg)]"
        >
          <p className="m-0">
            <strong>核心结论：</strong>
            {lead} {g ? g.action : ""}
          </p>
        </aside>
        {g ? <Guide g={g} /> : <Directory />}
        <ParentFaq locale="sc" path={relPath} items={faqItems} />
      </main>
      <SiteFooter locale="sc" />
    </>
  );
}

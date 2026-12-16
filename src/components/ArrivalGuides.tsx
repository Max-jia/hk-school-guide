import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { L } from "@/lib/i18n";
import { arrivalRoot, guides, evidence, type Arrival } from "@/lib/arrival-guides";
import { schools, assessment, outcome, psp, ssp, edb, historySource } from "@/lib/school-lists";

const sc = (text: string) => L(text, "sc");
const grid = "my-5 flex flex-wrap gap-x-5 gap-y-2 text-sm";
const card = "my-5 rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-card)] p-5";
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
function find(slug: string) {
  return guides.find((g) => g.slug === slug) ?? notFound();
}
export function arrivalMeta(slug = ""): Metadata {
  const { title, lead: description } = slug ? find(slug) : index;
  const url = arrivalRoot + (slug ? "/" + slug : "");
  return {
    title,
    description,
    alternates: { canonical: url, languages: { "zh-Hans": url } },
    openGraph: { title, description, url },
    twitter: { card: "summary", title, description },
  };
}
function Directory() {
  return (
    <>
      {["新来港入学手续", "18区租房和小一校网", "小学插班和费用", "中学课堂与升学"].map((title, i) => (
        <section key={title} className="my-8">
          <h2 className={h}>{title}</h2>
          <ul className="my-4 grid gap-4">
            {guides
              .filter((g) => (g.area ? 1 : g.primary?.length ? 2 : g.middle?.length ? 3 : 0) === i)
              .map((g) => (
                <li key={g.slug}>{href(arrivalRoot + "/" + g.slug, g.title)}</li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
function Guide({ g }: { g: Arrival }) {
  const { addresses, ps, ss, nets, directory, district } = evidence(g);
  const placement = !addresses.length && !ps.length && !ss.length;
  return (
    <>
      {placement && (
        <section className={card}>
          <h2 className={h}>先把两条申请途径分开</h2>
          <p className="mt-3">
            直接问学校时，把孩子目前在读年级和目标入学时间写清楚。若要申请教育局学位安排支援，先读登记表第一页的资格及次数限制。表格要求填写最高就读班级，原校所修科目也未必能全部衔接。
          </p>
          <p className="mt-3">
            致电时可以这样问：“孩子目前在内地读___年级，学籍状态为___，希望在___月到香港上课。按目前情况，应该先直接联系学校，还是可以登记学位安排支援？需要带哪些文件原件？”
          </p>
          <div className={grid}>
            {href(
              "https://www.edb.gov.hk/attachment/tc/student-parents/placement-assistance/about-placement-assistance/placement_assistance_registration_form_nac_c.pdf",
              "新来港儿童适用登记表及区域电话",
            )}
            {href(
              "https://www.edb.gov.hk/sc/student-parents/newly-arrived-children/placement/index.html",
              "教育局入学安排",
            )}
            {href("https://www.hkengage.gov.hk/index.php/zh-CN/faq", "人才服务办公室常见问题")}
          </div>
        </section>
      )}
      {addresses.length > 0 && (
        <section className={card}>
          <h2 className={h}>先对门牌，再看校网</h2>
          {addresses.map((e) => (
            <div className="my-4 border-b border-[var(--p-gray-300)] pb-3" key={e.slug}>
              <h3 className="font-semibold">
                {href("/cn/estates/" + e.slug, sc(e.name) + " · " + e.nets.join("/") + "网")}
              </h3>
              <p>{sc(e.summary)}</p>
              <p className="mt-1 text-sm">{sc(e.gap)}</p>
            </div>
          ))}
          <p>
            上面只列选取的屋苑。楼盘广告的片区划分不能代替实际住址审核。已在读小学的孩子申请插班，另查校方的空缺和招收年级。
          </p>
        </section>
      )}
      {nets.map((net) => {
        const { total, top, pct, mid, late } = outcome(net);
        const local = [...schools.values()].filter((s) => s.net === net);
        return (
          <section key={net} className={card}>
            <h2 className={h}>{net}网有多少所小学可以先看</h2>
            <p className="mt-3">
              2027年度自行分配名册有{local.length}所官津小学，其中男女校
              {local.filter((s) => s.sex === "男女").length}所、男校
              {local.filter((s) => s.sex === "男").length}所、女校{local.filter((s) => s.sex === "女").length}
              所。乙部是统一派位按住址校网填报的部分，最终可选学校以当届选校名单为准。
            </p>
            <p className="mt-3">
              2025年在该网乙部获派的{total}人中，{top}人拿到前三志愿（{pct}%），{mid}人获派第四至第十志愿，
              {late}人获派第十一志愿或以后。这组历史数字不能推算某一所的录取机会，也不适用于插班。
            </p>
            <div className={grid}>
              {href("/cn/lists/primary-net-" + net, "逐校看课表与升中关系")}
              {href("/cn/tools/p1-school-net#net-" + net, "查官津学校名单")}
              {href("/cn/tools/p1-simulator", "试填志愿")}
            </div>
          </section>
        );
      })}
      {ps.map((s) => (
        <section className={card} key={s.id}>
          <h2 className={h}>{sc(s.name)}</h2>
          <p className="mt-2">
            {sc(s.kind + " · " + s.sex + "校")} · 注册编号 {s.id}
          </p>
          <p>
            {sc(s.address)} · 一般上午{s.start}上学
          </p>
          {s.cert && (
            <p className="mt-2">
              {href(
                "https://applications.edb.gov.hk/schoolsearch/schoolfee/" + s.id + ".pdf",
                "教育局收费证明书",
              )}
              列{sc(s.cert)}，生效日为{s.effective}。适用于本地生相应课程，下一学年另核。
              {!s.fee.replaceAll(",", "").includes(String(s.amount)) &&
                "《小学概览2026》另列" + sc(s.fee.replaceAll(")", "）")) + "，预算按收费证明书计。"}
            </p>
          )}
          <p className="mt-2">
            教学语言栏写的是“{sc(s.lang)}”。全年全科测考，小一有{sc(assessment(s))}，小二至小六有
            {sc(assessment(s, 2))}。
          </p>
          <p className="mt-2">
            {s.route ? sc(s.route) : "概览没有列出一条龙、直属或联系中学。"}{" "}
            学校关系无法说明本届有多少人实际升读。
          </p>
          <div className={grid}>
            {href(s.url, "学校官网")}
            {href("/cn/schools/primary/" + s.slug, "学校名录")}
            {s.report && href("/cn/reports/" + s.report, "深度报告")}
          </div>
        </section>
      ))}
      {ss.map((s, i) => (
        <section className={card} key={s.id}>
          <h2 className={h}>{sc(s.name)}</h2>
          <p className="mt-3">2027/28拟用英文授课的初中科目包括{sc(s.en)}。</p>
          {s.mix !== "-" && <p className="mt-2">按班别、分组或校本安排的栏目另列{sc(s.mix)}。</p>}
          {s.exam && (
            <>
              <h3 className="mt-5 font-semibold">公开考试和升学资料 {sc(s.exam.cohort)}</h3>
              {s.exam.results.map((r, j) => (
                <p key={j} className="my-2">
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
          <div className={grid}>
            {href(ssp + "sch_detail.php?lang_id=2&sch_id=" + s.id, "分科原表及注释")}
            {href("/cn/lists/" + directory[i] + "#s" + s.id, "同区中学对照")}
          </div>
        </section>
      ))}
      <section className="my-7">
        <h2 className={h}>接下来怎么查</h2>
        <p className="mt-3">{g.action}</p>
        <div className={grid}>
          {district && href("/cn/lists/" + district.slug + "-primary-transport", "本区小学接送时间")}
          {href("/cn/tools/admissions-calendar-2027", "报名时间表")}
          {ps.length > 0 && href(psp, "小学概览 CSV")}
          {nets.length > 0 && href(historySource, "教育局2025派位原表")}
          {nets.length > 0 && href(edb, "2027小一校网名册")}
          {placement && href("/cn/blog/hong-kong-school-transfer-calendar-2027", "中小学插班时间表")}
        </div>
      </section>
    </>
  );
}
export default function ArrivalGuides({ slug = "" }: { slug?: string }) {
  const g = slug ? find(slug) : null;
  const { title, lead } = g || index;
  return (
    <>
      <SiteHeader locale="sc" />
      <main className="mx-auto max-w-3xl px-4 py-9 leading-7 text-[var(--p-fg)] sm:px-8 [overflow-wrap:anywhere]">
        {g ? href(arrivalRoot, "来港读书问答") : href("/cn/lists", "查学校名单")}
        <h1 className="my-5 font-serif text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
        <p className="text-lg leading-relaxed">{lead}</p>
        {g ? <Guide g={g} /> : <Directory />}
      </main>
      <SiteFooter locale="sc" />
    </>
  );
}

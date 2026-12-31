import DistrictSchoolNets from "@/components/DistrictSchoolNets";
import ParentFaq, { type ParentQuestion } from "@/components/ParentFaq";
import Link from "next/link";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AdSlot from "@/components/ads/AdSlot";
import Localize from "@/components/Localize";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { getBlogMeta } from "@/lib/blog";
import { DISTRICTS, districtMetadata, findDistrictSecondary } from "@/lib/districts";
import { DIRECTORY_SCHOOLS } from "@/lib/school-directory-pilot";
import { publicSchoolGrade, schoolReportForRecord } from "@/lib/public-school-report";
import schools from "@/content/schools.json";
import kindergartens from "@/content/kindergartens.json";
import styles from "./district.module.css";

type Stage = "primary" | "kindergarten";
type School = {
  school_no: number;
  name_zh: string;
  name_display?: string;
  district_zh: string;
  class_teacher_ratio?: string | null;
  teacher_ratio?: string | null;
  kg_type?: string | null;
  address_zh?: string | null;
  fees?: string | null;
};
const profiles = new Map<string, string>();
for (const profile of DIRECTORY_SCHOOLS) {
  const number = profile.schoolNumber?.match(/^\d{6}/)?.[0];
  if (number) profiles.set(profile.stage + "/" + number, `/schools/${profile.stage}/${profile.slug}`);
}
function directoryEntry(school: School, stage: Stage) {
  const number = String(school.school_no).slice(0, 6);
  const report = schoolReportForRecord(school, stage);
  return { school, number, stage, report, grade: publicSchoolGrade(report), profile: profiles.get(stage + "/" + number) };
}
type Entry = ReturnType<typeof directoryEntry>;

export function generateStaticParams() {
  return DISTRICTS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return districtMetadata(slug, "tc");
}

function SchoolTable({ rows, locale, isKg }: { rows: Entry[]; locale: Locale; isKg: boolean }) {
  const ratioLabel = isKg ? "师生比" : "班师比";
  return (
    <Localize locale={locale}><table className={styles.table} aria-label={L(isKg ? "幼稚园" : "小学", locale)}>
      <thead><tr>{["学校", "平台评级", "学费", ratioLabel, "报告"].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody>{rows.map(({ school, stage, number, grade, report, profile }) => (
        <tr key={school.school_no}>
          <td className={styles.school}>
            <a href={profile ? localeHref(profile, locale) : `#record-${stage}-${number}`}>{school.name_display || school.name_zh}</a>
            {!profile && <small>旧登记记录</small>}
            {profile && isKg && school.kg_type && <small>{school.kg_type}</small>}
          </td>
          <td data-label={L("平台评级", locale)}><span className={styles.grade}>{grade}</span></td>
          <td data-label={L("学费", locale)}>{school.fees || "—"}</td>
          <td data-label={L(ratioLabel, locale)}>{(isKg ? school.teacher_ratio : school.class_teacher_ratio) || "—"}</td>
          <td data-label={L("报告", locale)}>{report ? <a href={localeHref(`/reports/${report.c}`, locale)}>{grade === "品牌总览" ? "看品牌报告" : grade === "历史档案" ? "看历史档案" : "深度报告"}</a> : "—"}</td>
        </tr>
      ))}</tbody>
    </table></Localize>
  );
}
export default async function DistrictPage({
  params,
  locale = "tc",
}: {
  params: Promise<{ slug: string }>;
  locale?: Locale;
}) {
  const { slug } = await params;
  const d = DISTRICTS.find((x) => x.slug === slug);
  if (!d) {
    return (
      <main className="w-full min-w-0 max-w-full">
        <SiteHeader locale={locale} />
        <p className="p-8 text-[var(--p-secondary)]">{L("找不到该地区。", locale)}</p>
        <SiteFooter locale={locale} />
      </main>
    );
  }
  const ps = schools.filter(s => s.district_zh === d.zh).map(s => directoryEntry(s, "primary"));
  const kg = kindergartens.filter(s => s.district_zh === d.zh).map(s => directoryEntry(s, "kindergarten"));
  const sec = findDistrictSecondary(d.slug);
  const districtArticle = sec?.districtArticleSlug ? getBlogMeta(sec.districtArticleSlug) : undefined;
  const isRated = (row: Entry) => ["S", "A+", "A", "B"].includes(row.grade);
  const psRated = ps.filter(isRated).length;
  const kgRated = kg.filter(isRated).length;
  const legacy = [...ps, ...kg].filter(row => !row.profile);

  const faqs: ParentQuestion[] = [
    {
      question: `${d.zh}有官方 Band 1 中学名单或小学排名吗？`,
      answer: sec
        ? `香港教育局与家庭与学校合作事宜委员会（CHSC）均不公布官方中学 Band 1/2/3 分级或全港小学排名，坊间榜单多属估算。建议改看官方可核查指标：${d.zh}共有 ${sec.total} 所中学（中一 ${sec.s1Classes} 班），其中 ${sec.emiMath} 所（${sec.emiMathPct}%）在 2027/28 初中拟开科目的英文栏列出数学，${sec.degreeEnrolled} 所（${sec.degreeEnrolledPct}%）在公开资料披露学士实际入读人数或比例，并按校网核对本区 ${ps.length} 所小学。`
        : `香港教育局与 CHSC 均不公布官方中小学综合排名或 Banding。家长可在本页查核${d.zh}已收录的 ${ps.length} 所小学与 ${kg.length} 所幼稚园之小一校网、资助类别、学费与班师比。`,
    },
    {
      question: `对比${d.zh}中学时，除了全英授课（EMI）还应看哪些官方数据？`,
      answer: sec
        ? `全港中学对公开试与升学资料采用 7 类不同披露口径（不可混为一谈）：${d.zh} ${sec.total} 所中学中，${sec.degreeEnrolled} 所列出「学士入读人数或比例」，另有学校仅列出录取意向、分科达标率或毕业生去向分布，尚有 ${sec.pending} 所待补证。同时本区共有 ${sec.dssCount} 所直资中学（全港统一派位以外可另行报读）、${sec.aidedCount} 所资助中学与 ${sec.govCount} 所官立中学，可配合自行分配配对器与各校周年报告原件交叉核对。`
        : `除授课语言档位（全英、按班组英文或中文授课）外，应区分校方公布的是「学士实际入读人数或比例」、「联招录取意向」抑或「分科达标率」，并留意直资与官津中学的不同收生程序。`,
    },
    {
      question: `住${d.zh}报读小一或升中，校网规则有哪些常见误区？`,
      answer: `小一自行分配学位阶段全港可跨网选报 1 所官立／资助小学，统一派位乙部则以申请儿童「实际住址」所属小一校网为准；升中派位则一般按「就读小学所在校网」（获批跨网派位除外）而非单纯按住址划分，若屋苑或门牌靠近区界，建议以教育局小一校网图及官方街道门牌表复核。`,
    },
  ];

  return (
    <Localize locale={locale}>
    <main className="w-full min-w-0 max-w-full">
      <SiteHeader locale={locale} />
      <div className="mx-auto max-w-[1080px] min-w-0 px-4 pb-24">
        <div className="py-8">
          <p className="font-mono text-sm uppercase text-[var(--p-secondary)]">
            <a href={localeHref("/districts", locale)} className="text-[var(--p-secondary)] no-underline hover:underline">分区盘点</a> · {d.en}
          </p>
          <h1 className="font-serif text-[clamp(32px,5vw,48px)] font-bold leading-[1.08] tracking-[-1px] text-[var(--p-fg)]">
            {d.zh}小学、中学与幼稚园盘点
          </h1>
          <p className="mt-2 max-w-[680px] text-[var(--p-secondary)]">{d.blurb}</p>

          {/* 首屏 GEO Answer Capsule：直接回答高搜索意图问题且严守零虚构 Band 标签准则 */}
          <section
            aria-label={L("核心结论：如何查核本区中学与小学实力", locale)}
            className="mt-5 rounded-xl border border-black/15 bg-stone-50/80 p-4 dark:border-white/15 dark:bg-white/5"
          >
            <h2 className="font-serif text-base font-bold text-[var(--p-fg)]">
              在{d.zh}选校，先分清科目计划和实际升学去向
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-[var(--p-fg)]">
              <li>
                香港教育局不公布官方中学 Band 1/2/3 分级或全港小学排名；任何坊间分级榜单均属非官方估算，不作择校唯一依据。
              </li>
              {sec && (
                <li>
                  {d.zh}收录 {sec.total} 所中学（中一 {sec.s1Classes} 班，直资 {sec.dssCount} 所），其中{" "}
                  <strong>{sec.emiMath} 所（{sec.emiMathPct}%）</strong>在 2027/28 初中拟开科目的英文栏列出数学，
                  <strong>{sec.degreeEnrolled} 所（{sec.degreeEnrolledPct}%）</strong>公开学士实际入读人数或比例、{sec.pending} 所尚待补证；本区同时收录 {ps.length} 所小学及 {kg.length} 所幼稚园。
                </li>
              )}
              <li>
                小一统一派位乙部先按实际住址查校网。升中一般看就读小学所属的中学校网，获批跨网派位的学生另计。中学数学可能只在个别年级用英文教，选校前要问清楚分班安排。
              </li>
            </ul>
          </section>

          <DistrictSchoolNets district={d} locale={locale} />
          <div className="mt-5 flex flex-wrap gap-3 font-mono text-xs uppercase text-[var(--p-secondary)]">
            {sec && (
              <a href="#district-secondary" className="inline-flex min-h-10 items-center rounded-full border border-[var(--p-fg)] px-3 underline underline-offset-4">
                中学 {sec.total} 所 ↓
              </a>
            )}
            <a href="#district-primary" className="inline-flex min-h-10 items-center rounded-full border border-[var(--p-fg)] px-3 underline underline-offset-4">小学 {ps.length} 所 ↓</a>
            <a href={localeHref(`/schools/primary/directory?district=${encodeURIComponent(d.zh)}`, locale)} className="inline-flex min-h-10 items-center px-2 underline underline-offset-4">筛选本区小学 →</a>
            <a href="#district-kindergarten" className="inline-flex min-h-10 items-center rounded-full border border-[var(--p-fg)] px-3 underline underline-offset-4">幼稚园 {kg.length} 所 ↓</a>
            <a href={localeHref(`/schools/kindergarten/directory?district=${encodeURIComponent(d.zh)}`, locale)} className="inline-flex min-h-10 items-center px-2 underline underline-offset-4">筛选本区幼稚园 →</a>
            <span className="rounded-full border border-[var(--p-fg)] px-3 py-1">已评级小学 {psRated}</span>
            <span className="rounded-full border border-[var(--p-fg)] px-3 py-1">已评级幼稚园 {kgRated}</span>
          </div>
        </div>

        {sec && (
          <section
            id="district-secondary"
            aria-label={L(`${d.zh}中学官方透明度速览`, locale)}
            className="mt-6 border-t border-black/10 pt-6 dark:border-white/10"
          >
            <h2 className="font-serif text-2xl font-bold text-[var(--p-fg)]">
              {d.zh}中学官方透明度速览（{sec.total} 所）
            </h2>
            <p className="mt-2 max-w-[740px] text-sm text-[var(--p-secondary)]">
              整理自《中学概览 2026/27》及各校周年报告原件。不同学校公开试与升学披露口径不同，不混用“录取意向”与“学士实际入读人数或比例”。
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-lg border border-black/10 p-3 dark:border-white/10">
                <p className="font-mono text-xs text-[var(--p-secondary)]">中学总数</p>
                <p className="mt-1 font-serif text-2xl font-bold text-[var(--p-fg)]">{sec.total} 所</p>
                <p className="mt-0.5 text-xs text-[var(--p-secondary)]">官{sec.govCount} / 资{sec.aidedCount} / 直{sec.dssCount}</p>
              </div>
              <div className="rounded-lg border border-black/10 p-3 dark:border-white/10">
                <p className="font-mono text-xs text-[var(--p-secondary)]">中一总班数</p>
                <p className="mt-1 font-serif text-2xl font-bold text-[var(--p-fg)]">{sec.s1Classes} 班</p>
                <p className="mt-0.5 text-xs text-[var(--p-secondary)]">2026/27 已填报班数</p>
              </div>
              <div className="rounded-lg border border-black/10 p-3 dark:border-white/10">
                <p className="font-mono text-xs text-[var(--p-secondary)]">直资中学</p>
                <p className="mt-1 font-serif text-2xl font-bold text-[var(--p-fg)]">
                  {sec.dssCount === 0 ? "0 所" : `${sec.dssCount} 所`}
                </p>
                <p className="mt-0.5 text-xs text-[var(--p-secondary)]">
                  {sec.dssCount === 0 ? "本区无直资中学" : "可跨网独立报读"}
                </p>
              </div>
              <div className="rounded-lg border border-black/10 p-3 dark:border-white/10">
                <p className="font-mono text-xs text-[var(--p-secondary)]">2027/28 拟以英文教数学</p>
                <p className="mt-1 font-serif text-2xl font-bold text-[var(--p-fg)]">{sec.emiMath} 所</p>
                <p className="mt-0.5 text-xs text-[var(--p-secondary)]">占本区 {sec.emiMathPct}%</p>
              </div>
              <div className="rounded-lg border border-black/10 p-3 dark:border-white/10">
                <p className="font-mono text-xs text-[var(--p-secondary)]">披露学士入读数据</p>
                <p className="mt-1 font-serif text-2xl font-bold text-[var(--p-fg)]">{sec.degreeEnrolled} 所</p>
                <p className="mt-0.5 text-xs text-[var(--p-secondary)]">占本区 {sec.degreeEnrolledPct}%</p>
              </div>
              <div className="rounded-lg border border-black/10 p-3 dark:border-white/10">
                <p className="font-mono text-xs text-[var(--p-secondary)]">尚待补证</p>
                <p className="mt-1 font-serif text-2xl font-bold text-[var(--p-fg)]">{sec.pending} 所</p>
                <p className="mt-0.5 text-xs text-[var(--p-secondary)]">未录得可核查升学表</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
              <Link href={localeHref("/lists/secondary-emi-dse-2026", locale)} className="underline underline-offset-4">
                核对全港 439 校中学语言与 DSE 透明度榜 →
              </Link>
              <Link href={localeHref("/tools/s1-discretionary-matcher", locale)} className="underline underline-offset-4">
                2027/28 中一自行分配与面试撞期配对器 →
              </Link>
              <Link href={localeHref("/tools/school-net-map", locale)} className="underline underline-offset-4">
                36 校网与屋苑地图 →
              </Link>
              {districtArticle && (
                <Link href={localeHref(`/blog/${sec.districtArticleSlug}`, locale)} className="underline underline-offset-4">
                  阅读{d.zh}中学 EMI 与 DSE 专题解读 →
                </Link>
              )}
            </div>
          </section>
        )}

        <h2 id="district-primary" className="mt-8 border-t border-black/10 pt-6 font-serif text-2xl font-bold text-[var(--p-fg)] dark:border-white/10">
          小学（{ps.length} 所）
        </h2>
        <SchoolTable rows={ps} locale={locale} isKg={false} />

        <AdSlot placement="directory_mid" locale={locale} />
        <h2 id="district-kindergarten" className="mt-12 border-t border-black/10 pt-6 font-serif text-2xl font-bold text-[var(--p-fg)] dark:border-white/10">
          幼稚园（{kg.length} 所）
        </h2>
        <SchoolTable rows={kg} locale={locale} isKg />
        {legacy.length > 0 && <section className={styles.legacy}>
          <h2>旧登记记录</h2>
          <p>以下记录来自本区旧资料表，现行学校名录未匹配到相同学段及编号。学费和班制按原资料表阅读，请另核当前安排。</p>
          {legacy.map(({ school, number, stage }) => <article key={number + stage} id={`record-${stage}-${number}`}>
            <h3>{school.name_display || school.name_zh}</h3>
            <p>学校编号 {number} · {stage === "primary" ? "小学" : "幼稚园"} · {school.district_zh}</p>
            {school.address_zh && <p>{school.address_zh}</p>}
            {number === "571180" ? <p>教育局公布云景道校舍由 2026/27 学年起停办。 <a href="https://www.info.gov.hk/gia/general/202308/22/P2023082200219p.htm">查看合并公告</a></p> :
              <a href="https://applications.edb.gov.hk/schoolsearch/schoolsearch.aspx">到教育局核对学校登记</a>}
          </article>)}
        </section>}

        <ParentFaq items={faqs} locale={locale} path={`/districts/${d.slug}`} />

        <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-[var(--p-secondary)]">
          <span>数据来源：教育局学校概览（KGP/PSP/SSP）与各校公开周年报告 · 评级为本平台参考体系 · 不构成入学建议</span>
          <Link href={`/en/districts/${d.slug}`} className="underline underline-offset-4">
            English District Overview ({d.en}) →
          </Link>
        </p>
      </div>
      <SiteFooter locale={locale} />
    </main>
    </Localize>
  );
}

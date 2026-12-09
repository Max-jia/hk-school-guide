import DistrictSchoolNets from "@/components/DistrictSchoolNets";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Localize from "@/components/Localize";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { DISTRICTS, districtMetadata } from "@/lib/districts";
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
      <main className="w-full">
        <SiteHeader locale={locale} />
        <p className="p-8 text-[var(--p-secondary)]">{L("找不到该地区。", locale)}</p>
        <SiteFooter locale={locale} />
      </main>
    );
  }
  const ps = schools.filter(s => s.district_zh === d.zh).map(s => directoryEntry(s, "primary"));
  const kg = kindergartens.filter(s => s.district_zh === d.zh).map(s => directoryEntry(s, "kindergarten"));
  const isRated = (row: Entry) => ["S", "A+", "A", "B"].includes(row.grade);
  const psRated = ps.filter(isRated).length;
  const kgRated = kg.filter(isRated).length;
  const legacy = [...ps, ...kg].filter(row => !row.profile);

  return (
    <Localize locale={locale}>
    <main className="w-full">
      <SiteHeader locale={locale} />
      <div className="mx-auto max-w-[1080px] px-4 pb-24">
        <div className="py-8">
          <p className="font-mono text-sm uppercase text-[var(--p-secondary)]">
            <a href={localeHref("/districts", locale)} className="text-[var(--p-secondary)] no-underline hover:underline">分区盘点</a> · {d.en}
          </p>
          <h1 className="font-serif text-[clamp(32px,5vw,48px)] font-bold leading-[1.08] tracking-[-1px] text-[var(--p-fg)]">
            {d.zh}小学与幼稚园盘点
          </h1>
          <p className="mt-2 max-w-[680px] text-[var(--p-secondary)]">{d.blurb}</p>
          <DistrictSchoolNets district={d} locale={locale} />
          <div className="mt-5 flex flex-wrap gap-3 font-mono text-xs uppercase text-[var(--p-secondary)]">
            <a href="#district-primary" className="inline-flex min-h-10 items-center rounded-full border border-[var(--p-fg)] px-3 underline underline-offset-4">小学 {ps.length} 所 ↓</a>
            <a href={localeHref(`/schools/primary/directory?district=${encodeURIComponent(d.zh)}`, locale)} className="inline-flex min-h-10 items-center px-2 underline underline-offset-4">筛选本区小学 →</a>
            <a href="#district-kindergarten" className="inline-flex min-h-10 items-center rounded-full border border-[var(--p-fg)] px-3 underline underline-offset-4">幼稚园 {kg.length} 所 ↓</a>
            <a href={localeHref(`/schools/kindergarten/directory?district=${encodeURIComponent(d.zh)}`, locale)} className="inline-flex min-h-10 items-center px-2 underline underline-offset-4">筛选本区幼稚园 →</a>
            <span className="rounded-full border border-[var(--p-fg)] px-3 py-1">已评级小学 {psRated}</span>
            <span className="rounded-full border border-[var(--p-fg)] px-3 py-1">已评级幼稚园 {kgRated}</span>
          </div>
        </div>

        <h2 id="district-primary" className="mt-8 border-t border-black/10 pt-6 font-serif text-2xl font-bold text-[var(--p-fg)] dark:border-white/10">
          小学（{ps.length} 所）
        </h2>
        <SchoolTable rows={ps} locale={locale} isKg={false} />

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

        <p className="mt-8 font-mono text-xs text-[var(--p-secondary)]">
          数据来源：教育局学校概览（KGP/PSP 2025）与公开资料 · 评级为本平台参考体系 · 不构成入学建议
        </p>
      </div>
      <SiteFooter locale={locale} />
    </main>
    </Localize>
  );
}

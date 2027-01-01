import secondaryData from "@/content/secondary-emi-dse-2026.json";
import PrimaryFeeReport, { feeIntro } from "@/components/PrimaryFeeReport";
import PartBReport from "@/components/PartBReport";
import KgVacancyReport, { kgVacancyIntro } from "@/components/KgVacancyReport";
import SecondaryEmiDseReport, { secondaryEmiDseIntro } from "@/components/SecondaryEmiDseReport";
import { ListEvidence } from "@/components/SelectionEvidence";
import ParentFaq from "@/components/ParentFaq";
import AdSlot from "@/components/ads/AdSlot";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SchoolListSearch from "@/components/SchoolListSearch";
import { L, languageAlternates, localeHref, otherLocale, type Locale } from "@/lib/i18n";
import { buildOgImageUrl } from "@/lib/og-image";
import {
  EDUCATION_DATA_CATALOGS,
  breadcrumbJsonLd,
  isCatalogDataset,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";
import { primaryNetArticles } from "@/lib/blog-clusters";
import {
  lists,
  listBySlug,
  listPath,
  pairPath,
  schoolPairs,
  assessment,
  divided,
  math,
  edb,
  psp,
  ssp,
  historySource,
  type PS,
  type SS,
  type KG,
} from "@/lib/school-lists";

const link = "underline decoration-[var(--p-purple)] underline-offset-4 hover:decoration-2";
const muted = "text-sm text-[var(--p-secondary)]";
const panel = "rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-card)] p-4 sm:p-6";
const heading = "text-xl font-semibold leading-tight";
const nav = "flex flex-wrap gap-x-5 gap-y-2 text-sm";
const hub = {
  title: "香港選校名單｜按區、校網及學段比較",
  intro: "查幼稚園半日及全日學費、小學測考和升中關係、中學分科授課語言與公開試去向。",
};
const pairs = {
  title: "同校網小學比較｜上課、測考及升中銜接",
  intro:
    "按小一校網找兩所學校，並排看上放學時間、課節、評估和升中關係。配對按同網及條件差異選取，沒有排名次序。",
};
const paper = {
  title: "小一統一派位｜36校網乙部首三志願比例",
  intro:
    "2025年，36個住址校網經乙部獲派的17,088人中，77.4%獲派首三志願。逐網對照2024及2025年三組志願的人數與比例，了解只填三所的風險，以及為何算不出單校首選率。",
};
function words(locale: Locale) {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const go = (href: string, label: string) => (
    <a className={link} href={href.startsWith("/") ? localeHref(href, locale) : href}>
      {t(label)}
    </a>
  );
  return { t, go };
}
function data(slug: string) {
  if (!slug) return hub;
  if (slug === "primary-pairs") return pairs;
  if (slug === "primary-fee-changes") return feeIntro;
  if (slug === "p1-allocation-2025") return paper;
  if (slug === "kg-closures-vacancies") return kgVacancyIntro;
  if (slug === "secondary-emi-dse-2026") return secondaryEmiDseIntro;
  return listBySlug.get(slug) ?? notFound();
}
function pair(slug: string) {
  return schoolPairs.find((p) => p.slug === slug) ?? notFound();
}
function pairInfo(slug: string) {
  const { left: l, right: r, net, title } = pair(slug);
  return {
    title: title + "｜" + net + "校網小學比較",
    intro: `一般上學時間分別為${l.start}和${r.start}。小一全年全科測考，${l.name}列${assessment(l)}，${r.name}列${assessment(r)}。下表另列高小安排、上課語言及升中關係。`,
  };
}
const DATASET_OG_IMAGE: Record<string, (locale: Locale) => string> = {
  "primary-fee-changes": (loc) => `/data/primary-fee-changes-${loc}.png`,
  "p1-allocation-2025": (loc) => `/data/p1-part-b-2024-25-${loc}.png`,
  "kg-closures-vacancies": (loc) => `/data/kg-closures-vacancies-${loc}.png`,
  "secondary-emi-dse-2026": (loc) => `/data/secondary-emi-dse-2026-${loc}.png`,
};

export function selectionMeta(locale: Locale, slug = "", vs = false): Metadata {
  const info = vs ? pairInfo(slug) : data(slug);
  const { t } = words(locale);
  const path = vs ? pairPath(slug) : slug ? listPath(slug) : "/lists";
  const title = t(info.title),
    description = t(info.intro);
  const url = localeHref(path, locale);
  const ogImage =
    !vs && DATASET_OG_IMAGE[slug]
      ? DATASET_OG_IMAGE[slug](locale)
      : buildOgImageUrl({
          title,
          badge: t(vs ? "同網兩校並排比較" : "港學薈官方校網與名單"),
          sub: description,
          meta: t("香港教育局公開資料核對"),
          locale,
        });
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}
export function SelectionFrame({
  locale,
  path,
  title,
  intro,
  children,
}: {
  locale: Locale;
  path: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  const { t, go } = words(locale);
  return (
    <>
      <SiteHeader locale={locale} />
      <main className="mx-auto max-w-5xl px-4 pb-14 pt-8 leading-relaxed text-[var(--p-fg)] sm:px-8 [overflow-wrap:anywhere]">
        <nav className={nav + " justify-between"}>
          {path === "/lists" ? go("/tools", "選校工具") : go("/lists", "全部選校名單")}
          <a className={link} href={localeHref(path, otherLocale(locale))}>
            {locale === "tc" ? "简体" : "繁體"}
          </a>
        </nav>
        <header className="my-7 max-w-3xl">
          <h1 className="font-serif text-balance text-3xl font-bold leading-tight md:text-4xl">{t(title)}</h1>
          <p className="mt-4 text-lg">{t(intro)}</p>
        </header>
        {children}
        {isCatalogDataset(path) && (
          <aside id="dataset-reuse" className="mt-8 border-t border-[var(--p-gray-300)] pt-5 text-sm">
            <h2 className="font-semibold">{t("如何引用這份數據")}</h2>
            <p className="mt-2">
              {t("引用時請註明港學薈、統計年份及統計對象，並附上本頁和原表連結。涉及百分比時，請一併列出分母。")}
            </p>
            <div className={nav + " mt-2"}>
              {go("/terms", "數據使用條款（CC BY-NC 4.0）")}
              {EDUCATION_DATA_CATALOGS.map(({ platform, url }) => (
                <a key={url} href={url} className={link}>
                  {t(`港學薈數據合輯（${platform}）`)}
                </a>
              ))}
            </div>
          </aside>
        )}
        <AdSlot placement="directory_mid" locale={locale} />
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
function Hub({ locale }: { locale: Locale }) {
  const { go, t } = words(locale);
  const groups = ["全港", "小一校網", "幼稚園", "小學", "中學"];
  return (
    <>
      <nav className={panel + " flex flex-wrap gap-4"}>
        {go("/tools/school-net-map", "地址查校網與36網地圖")}
        {go("/estates", "按屋苑查校網")}
        {go("/lists/primary-pairs", "同網兩校比較")}
        {go("/lists/primary-fee-changes", "93所直資及私立小學歷年學費")}
        {go("/lists/p1-allocation-2025", "36網乙部首三志願及兩年比較")}
        {go("/lists/kg-closures-vacancies", "幼稚園停辦與18區學位空缺")}
        {go("/lists/secondary-emi-dse-2026", "439校中學授課語言與升學透明度")}
        {go("/tools/primary-to-secondary-pathways", "一條龍／直屬／聯繫升中圖譜")}
        {go("/tools/hk-education-cost-calculator", "15年K1-S6學費總帳計算機")}
        {go("/tools/s1-discretionary-matcher", "中一自行兩校配對器")}
        {go("/tools/primary-transfer", "小學插班公告")}
        {go("/tools/admissions-calendar-2027", "報名日曆")}
      </nav>
      <div className={nav + " mt-6"}>
        {groups.map((g, i) => (
          <a key={g} className={link} href={"#group-" + i}>
            {t(g)}
          </a>
        ))}
      </div>
      {groups.map((g, i) => (
        <section id={"group-" + i} key={g} className="mt-8 scroll-mt-24">
          <h2 className={heading}>{t(g)}</h2>
          <ul className={"mt-4 grid gap-3 " + (i === 1 ? "grid-cols-3 sm:grid-cols-6" : "sm:grid-cols-2")}>
            {lists
              .filter((l) => l.section === g)
              .map((l) => (
                <li key={l.slug} className="border-b border-[var(--p-gray-300)] pb-3">
                  {go(listPath(l.slug), l.net ? l.net + "校網" : l.title)}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
const searchText = (s: string) => s + "｜" + L(s, "sc");
function search(locale: Locale, label: string, unit = "所", group = "全部地區") {
  const { t } = words(locale);
  return {
    label: t(label),
    unit: t(unit),
    all: t(group),
    reset: t("重設"),
    empty: t("沒有相符資料，請減少條件。"),
  };
}
const schoolType = (s: PS | SS) => s.kind + " · " + s.sex + "校";
const times = (s: PS) => "上午" + s.start + " → " + (s.finish ? "下午" + s.finish : "放學時間見校方備註");
const course = (s: PS) => "一般每日" + s.lessons + "節，每節" + s.minutes + "分鐘";
function Fee({ s, locale }: { s: PS; locale: Locale }) {
  if (!s.cert) return null;
  const { go, t } = words(locale);
  const differs = !s.fee.replaceAll(",", "").includes(String(s.amount));
  return (
    <div className="my-3">
      <p className="font-semibold">{t(s.cert)}</p>
      <p className={muted}>
        {go("https://applications.edb.gov.hk/schoolsearch/schoolfee/" + s.id + ".pdf", "教育局收費證明書")} ·{" "}
        {s.effective} {t("生效")}
      </p>
      {differs && (
        <p className="mt-1 text-sm">
          {t(
            "《小學概覽2026》另列" +
              s.fee.replaceAll(")", "）") +
              "，" +
              (s.id === "324434" ? "該金額適用於小六。" : "小一預算按上方證明書計。"),
          )}
        </p>
      )}
    </div>
  );
}
function PrimaryLinks({ s, locale }: { s: PS; locale: Locale }) {
  const { go } = words(locale);
  return (
    <div className={nav + " mt-3"}>
      {go(s.url, "學校網站")}
      {go("/schools/primary/" + s.slug, "學校名錄")}
      {s.report && go("/reports/" + s.report, "深度報告")}
    </div>
  );
}
function Primary({ s, locale }: { s: PS; locale: Locale }) {
  const { go, t } = words(locale);
  return (
    <li className={panel}>
      <p className={muted}>
        {t(s.district + " · " + schoolType(s))} {s.net && go("/lists/primary-net-" + s.net, s.net + "校網")}
      </p>
      <h2 className={heading + " my-2"}>{t(s.name)}</h2>
      <p>{t(s.address)}</p>
      <Fee s={s} locale={locale} />
      <p>{t(times(s) + " · " + (s.vehicle || "車輛服務未列"))}</p>
      <p>{t(s.lang + " · " + course(s))}</p>
      <p className="mt-2">{t("小一全科：" + assessment(s))}</p>
      <p>{t("小二至六全科：" + assessment(s, 2))}</p>
      <p className="mt-2">{t(s.route || "概覽未列一條龍、直屬或聯繫中學。")}</p>
      <PrimaryLinks s={s} locale={locale} />
    </li>
  );
}
function Secondary({ s, locale, compact }: { s: SS; locale: Locale; compact: boolean }) {
  const { go, t } = words(locale);
  const e = s.exam;
  const area = lists.find((l) => l.ss && l.district === s.district)!;
  const lang = (text: string) => (text && text !== "-" ? text : "未列");
  return (
    <li id={"s" + s.id} className={panel + " scroll-mt-24"}>
      <div className={muted}>
        {t([s.district, schoolType(s), s.classes ? "中一" + s.classes + "班" : "中一班數未列"].join(" · "))}
      </div>
      <h2 className={heading + " my-2"}>{t(s.name)}</h2>
      <p className="mb-2 font-semibold">{t("中一入學 · " + [s.dp, s.central].filter(Boolean).join("、"))}</p>
      <p>{t("英文授課：" + lang(s.en))}</p>
      {(!compact || s.mix !== "-") && <p>{t("按班別、組別或校本安排：" + lang(s.mix))}</p>}
      {!compact && <p>{t("中文授課：" + lang(s.cn))}</p>}
      {compact ? (
        <p className="mt-3">
          {go(listPath(area.slug) + "#s" + s.id, e ? "查成績、分母及升學記錄" : s.outcomeGap ? "查分科安排及待核資料" : "查分科安排")}
        </p>
      ) : e ? (
        <div className="mt-4 border-t border-[var(--p-gray-300)] pt-3">
          <h3 className="font-semibold">{t([s.outcomeScope || "公開試及升學資料", e.cohort].filter(Boolean).join(" · "))}</h3>
          {e.results.map((r, i) => (
            <p key={i} className="mt-2">
              <b>{t(["成績　", "分母　", "去向　"][i])}</b>
              {t(r)}
            </p>
          ))}
          <p className="my-3">{t(e.question)}</p>
          <div className={nav}>
            {e.refs.map(([href, label]) => (
              <span key={href + label}>{go(href, label)}</span>
            ))}
            {go("/blog/" + e.article, "區內選校分析")}
          </div>
        </div>
      ) : s.outcomeGap ? (
        <div className="mt-4 border-t border-[var(--p-gray-300)] pt-3">
          <h3 className="font-semibold">{t("公開試及升學資料待核")}</h3>
          <p className="my-2">{t(s.outcomeGap.note)}</p>
          {s.outcomeGap.refs.map(([href, label]) => (
            <span key={href}>{go(href, label)}</span>
          ))}
        </div>
      ) : (
        <p className={muted + " mt-2"}>{t("本表尚未核到可列的公開試與去向資料，不據此判斷學校表現。")}</p>
      )}
      <div className={nav + " mt-3"}>
        {go(ssp + "sch_detail.php?lang_id=2&sch_id=" + s.id, "中學概覽")}
        {go("/schools/secondary/" + s.slug, "學校名錄")}
        {s.report && go("/reports/" + s.report, "深度報告")}
      </div>
    </li>
  );
}
function Kindergarten({ s, locale }: { s: KG; locale: Locale }) {
  const { t, go } = words(locale);
  return (
    <li className={panel}>
      <p className={muted}>{t(s.district + " · " + s.basis)}</p>
      <h2 className={heading + " my-2"}>{t(s.name)}</h2>
      <p>{t(s.address)}</p>
      {s.free && <p className="mt-2 font-semibold">{t(s.free + " K1免學費")}</p>}
      {s.day && <p className="mt-2 font-semibold">{t("全日班 K1：" + s.day)}</p>}
      <div className={nav + " mt-3"}>
        {go(s.url, "校址收費原表")}
        {go("/schools/kindergarten/" + s.slug, "學校名錄")}
      </div>
    </li>
  );
}
function NetLinks({ net, locale }: { net: string; locale: Locale }) {
  const { go } = words(locale);
  return (
    <div className={nav + " my-4"}>
      {go("/blog/" + primaryNetArticles[net], net + "校網攻略")}
      {go("/tools/p1-school-net#net-" + net, "官津小學名單")}
      {go("/tools/p1-simulator", "乙部志願模擬")}
      {go("/estates", "查屋苑")}
      {go("/lists/p1-allocation-2025", "乙部數據")}
    </div>
  );
}
function PairLinks({ locale, net }: { locale: Locale; net?: string }) {
  const { go, t } = words(locale);
  const rows = schoolPairs.filter((p) => !net || p.net === net);
  if (!rows.length) return null;
  const links = rows.map((p) => (
    <li className="border-b border-[var(--p-gray-300)] pb-3" key={p.slug}>
      {t(p.net + "網 · ")}
      {go(pairPath(p.slug), p.title)}
    </li>
  ));
  return net ? (
    <section className="my-6">
      <h2 className={heading}>{t("同網小學並排比較")}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">{links}</ul>
    </section>
  ) : (
    <SchoolListSearch
      columns
      {...search(locale, "輸入其中一所學校", "組", "全部校網")}
      entries={rows.map((p) => ({ text: searchText(p.title), group: t(p.net + "校網") }))}
    >
      {links}
    </SchoolListSearch>
  );
}
function FilterPage({ slug, locale }: { slug: string; locale: Locale }) {
  const g = listBySlug.get(slug) ?? notFound();
  const { ps, ss, kg, net, district } = g;
  const { t, go } = words(locale);
  const degreeCount = ss?.filter((s) => s.outcomeScope === "學士入讀人數或比例").length ?? 0;
  return (
    <>
      <div className={panel}>
        {g.mathGuide && (
          <section id="math-scope" className="mb-3 scroll-mt-24 space-y-2">
            <h2 className="font-semibold">{t("數學在哪一級用英文？")}</h2>
            <p>{t(g.mathGuide.example)}</p>
            <div className={nav}>
              {go(g.mathGuide.url, "查本區分班例子")}
              {go("/lists/secondary-emi-dse-2026#math-districts", "各區對照")}
              {go(secondaryData.meta.sources[1].url, "家校會原表（ZIP）")}
            </div>
          </section>
        )}
        <p>{t(g.note)}</p>
        {ss && (
          <p className={muted + " mt-2"}>
            {t(
              "中一入學按2026/27概覽收生欄。自行分配指教育局機制，不參加統一派位的學校可能另行招生。中一班數屬2026/27學年，科目取自2027/28擬開設欄。星號及年級限制請看各校概覽。沒有列出成績的學校也可查分科安排。",
            )}
          </p>
        )}
        {degreeCount > 0 && (
          <p className="mt-3">
            {t(`這份名單有${degreeCount}所可查2025或2026屆的「學士入讀人數或比例」。勾選後只看有實際入讀數字、能辨認統計對象的學校。有的只計本地，有的包括海外，請先核對年份及分母。未列入的學校也可能有學生升讀學士。`)}
          </p>
        )}
        {ss && district && (
          <p className={muted + " mt-2"}>
            {t("332A指中、英、數分別達3、3、2級，公民科達標。332A2再計一科選修達2級，332A22則計兩科選修各達2級。")}
          </p>
        )}
        {kg && (
          <p className={muted + " mt-2"}>
            {t("金額為港幣，括號內是繳費期數。")} {go("/tools/kg-subsidy-calculator", "估算學費減免")}
          </p>
        )}
        {ps && (
          <p className={muted + " mt-2"}>
            {t(
              "課節、測考與升中關係採用《小學概覽2026》。校網按2027年度自行分配學位名冊標示，乙部可選學校另看當屆統一派位名冊。中學關係不代表實際升讀比例。",
            )}
          </p>
        )}
        <div className={nav + " mt-3"}>
          {ps && go(psp, "小學概覽原表 CSV")}
          {ps && go(edb, "教育局校網名冊")}
          {ss && go(ssp + "?lang_id=2", "中學概覽")}
          {net && go(historySource, "2025年派位報告附錄五")}
        </div>
      </div>
      {net && <NetLinks net={net} locale={locale} />}
      {district && (
        <div className={nav + " mt-4"}>
          {lists
            .filter((l) => l.district === district && l.slug !== slug)
            .map((l) => (
              <span key={l.slug}>{go(listPath(l.slug), l.title.replace(district, "").split("｜")[0])}</span>
            ))}
        </div>
      )}
      {ss && (
        <SchoolListSearch
          {...search(locale, "搜尋校名，可同時勾選下列條件")}
          entries={ss.map((s) => ({
            text: searchText(s.name),
            group: t(s.district),
            tags: [
              s.dp === "接受自行分配申請" ? "接受自行分配申請" : "",
              s.central === "參加統一派位" ? "參加統一派位" : "",
              s.exam ? "附成績或去向記錄" : "",
              s.outcomeScope === "學士入讀人數或比例" ? s.outcomeScope : "",
              math(s) ? "英文欄列數學" : "",
              divided(s) ? "按班或校本欄列數學" : "",
            ]
              .filter(Boolean)
              .map(t),
          }))}
        >
          {ss.map((s) => (
            <Secondary key={s.id} s={s} locale={locale} compact={!district} />
          ))}
        </SchoolListSearch>
      )}
      {ps && (
        <SchoolListSearch
          columns
          {...search(locale, "輸入校名、街道或中學")}
          entries={ps.map((s) => ({
            text: searchText([s.name, s.address, s.route, s.lang].join("｜")),
            group: t(s.district),
            tags: [
              s.vehicle ? "有校車或保姆車" : "",
              s.route ? "有中學關係" : "",
              s.report ? "有深度報告" : "",
            ]
              .filter(Boolean)
              .map(t),
          }))}
        >
          {ps.map((s) => (
            <Primary key={s.slug} s={s} locale={locale} />
          ))}
        </SchoolListSearch>
      )}
      {kg && (
        <SchoolListSearch
          columns
          {...search(locale, "輸入園名或街道", "個校址")}
          entries={kg.map((s) => ({
            text: searchText(s.name + "｜" + s.address),
            group: t(s.district),
            tags: [s.day ? "有全日班費額" : "", s.free ? "有免費半日班" : ""].filter(Boolean).map(t),
          }))}
        >
          {kg.map((s) => (
            <Kindergarten key={s.url} s={s} locale={locale} />
          ))}
        </SchoolListSearch>
      )}
      {net && <PairLinks net={net} locale={locale} />}
      <ListEvidence group={g} locale={locale} />
    </>
  );
}
export function SelectionPage({ locale, slug = "" }: { locale: Locale; slug?: string }) {
  return (
    <SelectionFrame locale={locale} path={slug ? listPath(slug) : "/lists"} {...data(slug)}>
      {!slug ? (
        <Hub locale={locale} />
      ) : slug === "primary-pairs" ? (
        <PairLinks locale={locale} />
      ) : slug === "primary-fee-changes" ? (
        <PrimaryFeeReport locale={locale} />
      ) : slug === "p1-allocation-2025" ? (
        <PartBReport locale={locale} />
      ) : slug === "kg-closures-vacancies" ? (
        <KgVacancyReport locale={locale} />
      ) : slug === "secondary-emi-dse-2026" ? (
        <SecondaryEmiDseReport locale={locale} />
      ) : (
        <FilterPage slug={slug} locale={locale} />
      )}
    </SelectionFrame>
  );
}
function clock(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
export function PairPage({ locale, slug }: { locale: Locale; slug: string }) {
  const { left: a, right: b, net } = pair(slug);
  const { go, t } = words(locale);
  const diff = clock(a.start) - clock(b.start);
  const earlier = diff < 0 ? a : b;
  const time = diff
    ? `${earlier.name}早${Math.abs(diff)}分鐘上學。兩校若坐不同車線，較遲上課的一所也可能要更早出門，先問清上車點和頭站時間。`
    : `兩校均在上午${a.start}上課。實際試走兩條返學路線，再核對雨天接送和課後活動的安排。`;
  const fields: [string, (s: PS) => string][] = [
    ["學校類別", schoolType],
    ["地址", (s) => s.address],
    ["上放學", times],
    ["交通", (s) => s.vehicle || "概覽未列"],
    ["教學語言", (s) => s.lang],
    ["一般課節", course],
    ["小一上學期以進展性評估代替測考", (s) => s.formative],
    ["小一全年全科", (s) => assessment(s)],
    ["小二至六全年全科", (s) => assessment(s, 2)],
    ["升中關係", (s) => s.route || "概覽未列三類關係"],
  ];
  const question = (s: PS) => {
    const change = Number(s.assess[3]) - Number(s.assess[1]);
    const focus =
      change > 0
        ? `二至六年級比小一每年多${change}次全科考試。可問小二第一次考試的範圍及溫習安排。`
        : `小一列${s.assess[1]}次全科考試，請老師再說明平日默書及單元評估是否計入成績。`;
    return (
      focus +
      (s.route
        ? "想升讀" +
          s.route.split("：")[1].split(/[、；]/)[0] +
          "，請分別問上屆有多少人合資格、申請及最終入讀。"
        : "若已有心儀中學，可向小學索取兩屆小六實際去向，核對入讀人數佔全屆多少。")
    );
  };
  return (
    <SelectionFrame locale={locale} path={pairPath(slug)} {...pairInfo(slug)}>
      <aside
        aria-label={t("核心結論")}
        className="mb-4 rounded-xl border-l-4 border-[var(--p-purple)] bg-purple-50/60 p-4 text-sm leading-relaxed text-[var(--p-fg)]"
      >
        <p className="m-0">
          <strong>{t("兩校對照核心結論（2026/27《小學概覽》核對）：")}</strong>
          {t(
            `${a.name}與${b.name}同屬小一 ${net} 校網。一般上課時間為 ${a.start} 對比 ${b.start}；小二至六全年全科測考為「${assessment(a, 2)}」對比「${assessment(b, 2)}」；升中關係為「${a.route || "概覽未列三類關係"}」對比「${b.route || "概覽未列三類關係"}」。`,
          )}
        </p>
      </aside>
      <p className={panel}>{t(time)}</p>
      <table className="mt-6 w-full table-fixed text-left text-sm sm:text-base">
        <caption className="mb-4 text-left">{t("《小學概覽2026》兩校資料")}</caption>
        <thead>
          <tr>
            <th className="w-1/4" scope="col">
              {t("項目")}
            </th>
            {[a, b].map((s) => (
              <th key={s.id} scope="col" className="p-2">
                {t(s.name)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {fields.map(([label, get]) => (
            <tr key={label} className="border-t border-[var(--p-gray-300)] align-top">
              <th className="py-3" scope="row">
                {t(label)}
              </th>
              {[a, b].map((s) => (
                <td key={s.id} className="p-2">
                  {t(get(s))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={muted + " my-3"}>
        {t(
          "資料依據 2026/27《小學概覽》及教育局 2027 年小一自行分配名冊核對（更新：2026-11-24）。測考次數只計全科，不包含所有功課及小測；乙部須看當屆選校名冊。",
        )}
      </p>
      <div className="my-6 grid gap-3 sm:grid-cols-2">
        {[a, b].map((s) => (
          <section className={panel} key={s.id}>
            <h2 className={heading}>{t(s.name)}</h2>
            <p className="mt-3">{t(question(s))}</p>
            <PrimaryLinks s={s} locale={locale} />
          </section>
        ))}
      </div>
      <div className={nav}>
        {go(psp, "小學概覽 CSV")}
        {go(edb, "教育局名冊")}
        {go("/lists/primary-net-" + net, net + "網全表")}
        {go("/lists/primary-pairs", "其他兩校比較")}
      </div>
      <NetLinks net={net} locale={locale} />
      <ParentFaq
        locale={locale}
        path={pairPath(slug)}
        items={[
          {
            question: "兩校的上課時間，哪所較長？",
            answer: `按一般課節估算，${a.name}每日${a.lessons}節、每節${a.minutes}分鐘，合共${Number(a.lessons) * Number(a.minutes)}分鐘；${b.name}每日${b.lessons}節、每節${b.minutes}分鐘，合共${Number(b.lessons) * Number(b.minutes)}分鐘。這個乘積只用來讀時間表，沒有計算午膳、小息或課後活動。時間較長也不能證明功課較多。`,
          },
          {
            question: "兩所都適合，應該怎樣排乙部？",
            answer: `先在當屆${net}網選校名冊核對兩校和收生性別。若兩所都可填，請家人分開寫下哪所更願意讀，再比較接送、授課語言和升中條件。校網往績無法算出兩校各自的第二志願機會，第三志願也要選一家能接受的學校。`,
          },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            jsonLdGraph(locale, [
              {
                ...webPageJsonLd({
                  path: pairPath(slug),
                  title: pairInfo(slug).title,
                  description: pairInfo(slug).intro,
                  locale,
                }),
                dateModified: "2026-11-24",
              },
              breadcrumbJsonLd(
                pairPath(slug),
                [
                  { name: "首頁", path: "/" },
                  { name: "同網兩校比較", path: "/lists/primary-pairs" },
                  { name: `${a.name} vs ${b.name}`, path: pairPath(slug) },
                ],
                locale,
              ),
            ]),
          ),
        }}
      />
    </SelectionFrame>
  );
}

import visits from "@/content/selection-events.json";
import type { Metadata } from "next";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import ParentFaq from "./ParentFaq";
import { L, languageAlternates, localeHref, type Locale } from "@/lib/i18n";
import { calendarPath, calendarRows, checkedOn, hongKongMinute, intakes, stages, statuses, type CalendarQuery } from "@/lib/admissions-calendar";
import { ORGANIZATION_ID, breadcrumbJsonLd, jsonLdGraph, serializeJsonLd, webPageJsonLd } from "@/lib/structured-data";
import { SITE_URL } from "@/lib/seo";

const title = "2027 香港入學日曆｜報名截止、面試與開放日";
const description = "按學段和入學學年查 PN、K1、小一、中一及插班收表日期。另列中一面試與小學開放日，可按場次下載日曆。";
export function calendarMetadata(locale: Locale): Metadata {
  const url = localeHref(calendarPath, locale);
  const tTitle = L(title, locale);
  const tDesc = L(description, locale);
  return {
    title: tTitle,
    description: tDesc,
    alternates: { canonical: url, languages: languageAlternates(calendarPath) },
    openGraph: {
      title: tTitle,
      description: tDesc,
      url,
      images: [{ url: "/og-home.png", width: 1200, height: 630, alt: tTitle }],
    },
    twitter: { card: "summary_large_image", title: tTitle, description: tDesc, images: ["/og-home.png"] },
  };
}
const faq = [
  { question: "錯過小一自行分配，還能辦理統派嗎？", answer: "之前沒有交過小一入學申請，可在2027年1月22日或以前向教育局補交。已經申請但沒有自行學位的家庭，等選校通知書再辦統派選校。兩項手續有各自的期限。" },
  { question: "校方公布了下一輪面試日，應在那天前交表嗎？", answer: "有些學校提早截表。保良局譚歐陽少芳紀念幼稚園公布第三輪面試在1月16日，該通告沒有列第三輪交表期限。準備補報，先到網上系統查收表安排。" },
  { question: "怎樣找學期中轉校的收表期？", answer: "在學段選小學插班或中學插班，再選入學學年。想2027年2月轉校，選2026/27學年中；準備讀完這一年再升班，選2027/28學年。同一校兩輪收表，招收年級亦可能不同。" },
  { question: "孩子拿到取錄通知，在哪裏查留位限期？", answer: "按錄取通知上的校舍、班別及註冊時間辦理；K1家庭可另看放榜及留位日曆。報名表截止當天，通常還未到獲錄家庭註冊的階段。" },
];
const related = [
  ["pn-application-deadlines-december-2027", "PN出生月份與校舍限制"],
  ["hk-k1-results-calendar-2027-28", "K1放榜及留位日曆"],
  ["p1-central-allocation-form-2027", "小一統派選校及交表日期"],
  ["hong-kong-school-transfer-calendar-2027", "中小學插班及求位信"],
  ["topics/secondary-school-interviews-2027", "40所中學面試指南"],
];
function dateLabel(value: string) {
  return value.replace(/^(\d{4})-(\d\d)-(\d\d)/, (_, y, m, d) => y + "年" + Number(m) + "月" + Number(d) + "日").replace("T", " ");
}

export default async function AdmissionsCalendarPage({ locale, searchParams }: { locale: Locale; searchParams: Promise<CalendarQuery> }) {
  const query = await searchParams;
  const now = hongKongMinute(new Date());
  const { stage, intake, status, entries } = calendarRows(query, now);
  const t = (v: string) => L(v, locale);
  const path = localeHref(calendarPath, locale);
  const url = SITE_URL + path;
  const download = new URLSearchParams({ lang: locale, stage, intake, status });
  const hasDownload = entries.some(entry => entry.end && entry.status !== "closed");
  const filters = [
    { name: "stage", label: "報讀學段", all: "全部學段", options: stages, value: stage },
    { name: "intake", label: "打算何時入學？", all: "全部入學時間", options: intakes, value: intake },
    { name: "status", label: "收表狀態", all: "全部狀態", options: statuses, value: status },
  ];
  const graph = jsonLdGraph(locale, [
    {
      ...webPageJsonLd({
        path: calendarPath,
        title,
        description,
        locale,
        mainEntity: { "@id": url + "#application" },
      }),
      dateModified: checkedOn,
    },
    {
      "@type": "WebApplication",
      "@id": url + "#application",
      url,
      name: t(title),
      description: t(description),
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      provider: { "@id": ORGANIZATION_ID },
      inLanguage: locale === "tc" ? "zh-Hant-HK" : "zh-Hans",
    },
    breadcrumbJsonLd(calendarPath, [{ name: "選校工具", path: "/tools" }, { name: title, path: calendarPath }], locale),
  ]);
  return <><SiteHeader locale={locale}/><main className="mx-auto max-w-5xl px-4 pb-12 sm:px-8">
    <header className="border-b border-stone-300 py-7 sm:py-10">
      <a href={localeHref("/tools",locale)} className="text-sm underline underline-offset-4">{t("選校工具")}</a>
      <h1 className="mt-4 font-serif text-3xl font-bold leading-tight sm:text-5xl">{t(title)}</h1>
      <p className="mt-4 max-w-3xl leading-7">{t("準備2027年9月入學，部分學校在2026年12月就會截止收表。這裏選錄已核實的校本報名、教育局申請及學期中插班日期。點開官方公告可查交表手續。")}</p>
      <p className="mt-2 text-sm text-stone-600">{t("公告核對")} {dateLabel(checkedOn)} · {t("所有時間均為香港時間")}</p>
      <nav className="mt-4 flex flex-wrap gap-5 text-sm underline underline-offset-4">
        <a href="#calendar-results">{t("查收表截止日期")}</a>
        <a href="#interviews">{t("中一面試")}</a>
        <a href="#open-days">{t("小學開放日")}</a>
      </nav>
    </header>
    <p className="mt-4 text-sm">{t("以下篩選只適用於報名截止日期。面試和開放日可在各場次旁單獨下載。")}</p>
    <form action={path+"#calendar-results"} method="get" className="my-6 grid items-end gap-3 rounded-lg border border-stone-300 bg-stone-50 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_1fr_auto]">
      {filters.map(f=><label className="grid gap-1 text-sm font-semibold" key={f.name}>{t(f.label)}
        <select name={f.name} defaultValue={f.value} className="min-h-11 w-full rounded border border-stone-400 bg-white px-2 text-base font-normal">
          <option value="">{t(f.all)}</option>
          {Object.entries(f.options).map(([value,label])=><option key={value} value={value}>{t(label)}</option>)}
        </select></label>)}
      <button className="min-h-11 rounded bg-[var(--p-fg)] px-6 font-semibold text-[var(--p-bg)]">{t("查看日期")}</button>
    </form>
    <section id="calendar-results" className="scroll-mt-16">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-2xl font-bold">{t("報名日程")} <span className="text-base font-normal">{entries.length}{t("項")}</span></h2>
        {(stage || intake || status) && <a className="underline" href={path+"#calendar-results"}>{t("清除篩選")}</a>}
      </div>
      {hasDownload && <div className="my-4 rounded-lg border border-stone-300 px-4 py-3 text-sm">
        <a className="font-semibold underline underline-offset-4" href={`/calendars/admissions-2027.ics?${download}`} download>{t("下載篩選後的截止日期（.ics）")}</a>
        <p className="mb-0 mt-2 text-stone-600">{t("可匯入 Apple 或 Google 日曆。檔案收錄尚未截止且有日期的項目。匯入後如校方改期，請按最新公告調整你的日曆。")}</p>
      </div>}
      {entries.length===0 && <p className="my-5">{t("這個組合暫無已核實的公告。可清除篩選，查看其他學年或收表狀態。")}</p>}
      {Object.entries(statuses).map(([key,label])=>{
        const group = entries.filter(e=>e.status===key);
        if (!group.length) return null;
        return <section key={key} className="mt-5">
          <h3 className="rounded-t border-b border-stone-300 bg-stone-100 px-4 py-2 font-semibold">{t(label)} · {group.length}</h3>
          <ul>{group.map(e=><li key={e.school+e.level} className="grid gap-2 border-b border-stone-300 px-2 py-4 sm:grid-cols-[11rem_1fr] sm:gap-5 sm:px-4">
            <div>
              <p className="text-xs text-stone-600">{t(e.end ? "截止交表" : "截止日期")}</p>
              <p className="mt-1 font-semibold tabular-nums">{e.end ? dateLabel(e.end) : t("校方未列")}</p>
              {e.end.length===10 && e.end===now.slice(0,10) && <p className="text-sm">{t("今日截止，請核對收件時間")}</p>}
            </div>
            <div><p className="text-sm text-stone-600">{t(stages[e.stage as keyof typeof stages])} · {t(intakes[e.intake as keyof typeof intakes])}</p>
              <h4 className="mt-1 text-lg font-semibold">{t(e.school)} <span className="text-base font-normal">｜{t(e.level)}</span></h4>
              {e.start && <p className="mt-1 text-sm">{t("開始收表")} {dateLabel(e.start)}</p>}
              <p className="mt-1 leading-7">{t(e.method)}</p>
              <a className="inline-block py-1 font-medium underline underline-offset-4" href={e.source} aria-label={t(e.school+" "+e.level+"：官方收生公告")}>{t("查看官方收生公告")} ↗</a>
            </div>
          </li>)}</ul>
        </section>;
      })}
    </section>
    {[true,false].map(interview=><section key={String(interview)} id={interview?"interviews":"open-days"} className="my-8 scroll-mt-20">
      <h2 className="font-serif text-2xl font-bold">{t(interview?"中一面試日期":"小學開放日時段")}</h2>
      <p className="mt-2 text-sm">{t("2026年12月15日核對選錄場次。")}{t(interview?"面試日按全天提醒，請另看個人邀請信。":"時間為香港時間，匯入日曆不等於已報名。")}</p>
      <ul>{visits.filter(v=>Boolean(v.guide)===interview).map(v=>{
        const past=v.finish?v.finish<=now:v.start<now.slice(0,10);
        return <li key={v.id} className="border-b border-stone-300 py-4">
          <p className="font-bold tabular-nums">{t(dateLabel(v.start))}{v.finish?"–"+v.finish.slice(11):""}</p>
          <h3 className="mt-1 text-lg">{t(v.school+" · "+v.what)}</h3><p>{t(v.note)}</p>
          <div className="mt-2 flex flex-wrap gap-4 text-sm underline underline-offset-4">
            <a href={v.source}>{t("校方公告")}</a>
            {v.guide&&<a href={localeHref("/blog/"+v.guide,locale)}>{t("面試指南")}</a>}
            {past?t("場次已過"):<a href={`/calendars/admissions-2027.ics?lang=${locale}&activity=${v.id}`} download={v.id+".ics"}>{t("加入日曆（.ics）")}</a>}
          </div>
        </li>;
      })}</ul>
    </section>)}
    <section className="my-8"><h2 className="font-serif text-xl font-bold">{t("交表之後怎樣跟進？")}</h2>
      <p className="mt-2 leading-7">{t("只列日期的學校可能按校務處辦公時間收件。遞交後保留確認電郵或收據；等候面試、查榜及註冊的家庭可按學段查看下一步。")}</p>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">{related.map(([slug,label])=><li key={slug}><a className="underline" href={localeHref("/blog/"+slug,locale)}>{t(label)}</a></li>)}</ul>
    </section>
    <ParentFaq items={faq} locale={locale} path={calendarPath}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(graph)}}/>
  </main><SiteFooter locale={locale}/></>;
}

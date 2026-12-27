import rows from "@/content/admissions-calendar-2027.json";
import visits from "@/content/selection-events.json";
import type { Metadata } from "next";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import ParentFaq from "./ParentFaq";
import AdmissionsAlertBox from "@/components/monetization/AdmissionsAlertBox";
import AdSlot from "@/components/ads/AdSlot";
import AdmissionsCalendarClient, {
  type CalendarClientEntry,
  type CalendarClientLabels,
  type CalendarClientVisit,
} from "./AdmissionsCalendarClient";
import { L, languageAlternates, localeHref, type Locale } from "@/lib/i18n";
import { calendarPath, checkedOn, hongKongMinute, intakes, stages, statuses } from "@/lib/admissions-calendar";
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
  { question: "錯過小一自行分配，還能辦理統派嗎？", answer: "之前沒有交過小一入學申請，可在2027年1月22日或以前向教育局補交。已申請但未獲自行學位，按選校通知書在1月18至24日網上選校，或在1月23日、24日其中一天到指定統一派位中心辦理。1月18日仍未收到通知書，請聯絡教育局學位分配組。" },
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

export default function AdmissionsCalendarPage({ locale }: { locale: Locale }) {
  const initialNow = hongKongMinute(new Date());
  const t = (v: string) => L(v, locale);
  const path = localeHref(calendarPath, locale);
  const url = SITE_URL + path;

  const mapLabels = (obj: Record<string, string>) =>
    Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, t(v)]));

  const rawEntries: CalendarClientEntry[] = rows.map((entry) => ({
    stage: entry.stage,
    intake: entry.intake,
    school: t(entry.school),
    level: t(entry.level),
    start: entry.start,
    end: entry.end,
    source: entry.source,
    method: t(entry.method),
    sourceAriaLabel: t(`${entry.school} ${entry.level}：官方收生公告`),
  }));

  const clientVisits: CalendarClientVisit[] = visits.map((v) => ({
    id: v.id,
    school: t(v.school),
    start: v.start,
    startLabel: t(dateLabel(v.start)),
    finish: v.finish,
    what: t(v.what),
    source: v.source,
    note: t(v.note),
    guide: v.guide,
  }));

  const ui: CalendarClientLabels = {
    filterNote: t("以下篩選只適用於報名截止日期。面試和開放日可在各場次旁單獨下載。"),
    stageLabel: t("報讀學段"),
    stageAll: t("全部學段"),
    intakeLabel: t("打算何時入學？"),
    intakeAll: t("全部入學時間"),
    statusLabel: t("收表狀態"),
    statusAll: t("全部狀態"),
    submitBtn: t("查看日期"),
    resultsHeading: t("報名日程"),
    itemsUnit: t("項"),
    clearFilter: t("清除篩選"),
    downloadFiltered: t("下載篩選後的截止日期（.ics）"),
    downloadNote: t("可匯入 Apple 或 Google 日曆。檔案收錄尚未截止且有日期的項目。匯入後如校方改期，請按最新公告調整你的日曆。"),
    emptyState: t("這個組合暫無已核實的公告。可清除篩選，查看其他學年或收表狀態。"),
    deadlineFormLabel: t("截止交表"),
    deadlineLabel: t("截止日期"),
    unlistedDeadline: t("校方未列"),
    dueTodayNote: t("今日截止，請核對收件時間"),
    startApplyLabel: t("開始收表"),
    viewOfficialNotice: t("查看官方收生公告"),
    interviewsHeading: t("中一面試日期"),
    openDaysHeading: t("小學開放日時段"),
    checkedSelectionNote: t("2026年12月15日核對選錄場次。"),
    interviewDayHint: t("面試日按全天提醒，請另看個人邀請信。"),
    openDayHint: t("時間為香港時間，匯入日曆不等於已報名。"),
    schoolNoticeLink: t("校方公告"),
    interviewGuideLink: t("面試指南"),
    sessionPast: t("場次已過"),
    addToCalendar: t("加入日曆（.ics）"),
  };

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
  return <><SiteHeader locale={locale}/><main className="mx-auto w-full min-w-0 max-w-5xl px-4 pb-12 sm:px-8">
    <header className="border-b border-stone-300 py-7 sm:py-10">
      <a href={localeHref("/tools",locale)} className="text-sm underline underline-offset-4">{t("選校工具")}</a>
      <h1 className="mt-4 font-serif text-3xl font-bold leading-tight sm:text-5xl">{t(title)}</h1>
      <p className="mt-4 max-w-3xl leading-7">{t("準備2027年9月入學，請選2027/28學年。想在今個學年轉校，請選2026/27學年中入學。面試、註冊和交表各有期限，請按校方公告辦理。")}</p>
      <p className="mt-2 text-sm text-stone-600">{t("最近更新部分招生公告")} {dateLabel(checkedOn)} · {t("所有時間均為香港時間")}</p>
      <nav className="mt-4 flex flex-wrap gap-5 text-sm underline underline-offset-4">
        <a href={localeHref("/tools/primary-transfer",locale)}>{t("按年級找小學插班")}</a>
        <a href="#calendar-results">{t("查收表截止日期")}</a>
        <a href="#interviews">{t("中一面試")}</a>
        <a href="#open-days">{t("小學開放日")}</a>
      </nav>
    </header>
    <AdmissionsCalendarClient
      locale={locale}
      path={path}
      initialNow={initialNow}
      rawEntries={rawEntries}
      visits={clientVisits}
      stageLabels={mapLabels(stages)}
      intakeLabels={mapLabels(intakes)}
      statusLabels={mapLabels(statuses)}
      ui={ui}
    />
    <section className="my-8"><h2 className="font-serif text-xl font-bold">{t("交表之後怎樣跟進？")}</h2>
      <p className="mt-2 leading-7">{t("只列日期的學校可能按校務處辦公時間收件。遞交後保留確認電郵或收據；等候面試、查榜及註冊的家庭可按學段查看下一步。")}</p>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">{related.map(([slug,label])=><li key={slug}><a className="underline" href={localeHref("/blog/"+slug,locale)}>{t(label)}</a></li>)}</ul>
    </section>
    <AdmissionsAlertBox
      locale={locale}
      defaultStage="primary"
      placement="admissions_calendar"
      entryPage={path}
    />
    <AdSlot placement="tool_after_result" locale={locale} />
    <ParentFaq items={faq} locale={locale} path={calendarPath}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(graph)}}/>
  </main><SiteFooter locale={locale}/></>;
}

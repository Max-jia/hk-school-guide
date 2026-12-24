import { L, type Locale } from "@/lib/i18n";
import { isTransferOpen, transferVacancyLabels, type TransferNotice } from "@/lib/admissions/transfers";

const action = "inline-flex min-h-11 items-center rounded-xl border border-[var(--p-fg)]/25 px-3 text-sm font-semibold hover:underline";

export default function TransferCard({ notice, status, locale }: { notice: TransferNotice; status: string; locale: Locale }) {
  const t = (value: string) => L(value, locale);
  const open = isTransferOpen(status);
  const callFirst = status === "先致電確認收表" || status === "常設指引，收表待確認";
  const publicSchool = notice.category === "資助小學" || notice.category === "官立小學";
  return <article className="flex flex-col gap-3 rounded-2xl border border-[var(--p-fg)]/15 p-4 sm:p-5">
    <header>
      <p className="m-0 text-xs font-semibold text-[var(--p-secondary)]">{[notice.district, notice.category, notice.academicYear, notice.round].filter((part) => part !== undefined).map(t).join(" · ")}</p>
      <h2 className="my-2 text-lg font-bold">{t(notice.name)}</h2>
      <p className="m-0 text-sm">{notice.grades.length ? notice.grades.join(" · ") : t("招生年級未公布")}</p>
    </header>
    {(open || callFirst) && <div className="rounded-xl bg-[var(--p-fg)]/5 p-3 text-sm leading-relaxed">
      <strong>{t(callFirst ? "請先聯絡校務處" : "現在可以怎樣做")}</strong>
      <p className="m-0">{t(notice.nextStep ?? notice.note ?? "查看校方申請指引，確認遞交方式。")}</p>
      <p className="mt-1 mb-0"><strong>{t("到校安排")}　</strong>{t(notice.visit ?? "出發前請向校方確認所需到校日期。")}</p>
    </div>}
    {status === "收表情況待覆核" && <p className="m-0 text-sm">{t("請先向校務處核對日期及該年級是否仍收表。")}</p>}
    <dl className="m-0 space-y-1.5 text-sm [&>div]:flex [&>div]:gap-2 [&_dt]:shrink-0 [&_dt]:font-semibold [&_dd]:m-0">
      <div><dt>{t("申請狀態")}</dt><dd>{t(status)}</dd></div>
      {notice.opensOn && <div><dt>{t("開始申請")}</dt><dd><time dateTime={notice.opensAt ? `${notice.opensOn}T${notice.opensAt}:00+08:00` : notice.opensOn}>{notice.opensOn} {notice.opensAt}</time></dd></div>}
      <div><dt>{t("申請截止")}</dt><dd>{notice.deadline ? <time dateTime={notice.deadlineTime ? `${notice.deadline}T${notice.deadlineTime}:00+08:00` : notice.deadline}>{notice.deadline} · {notice.deadlineTime ?? t("未列時間")}</time> : t("校方未列截止日期")}</dd></div>
      {notice.assessmentPriorityBy && <div><dt>{t("優先或保證評估期限")}</dt><dd>{notice.assessmentPriorityBy}</dd></div>}
      <div><dt>{t("入讀時間")}</dt><dd>{t(notice.entryTiming ?? "具體月份請向校方確認")}</dd></div>
      <div><dt>{t("學位狀態")}</dt><dd>{t(transferVacancyLabels[notice.vacancy])}</dd></div>
      <div><dt>{t("學費")}</dt><dd>{notice.tuition
        ? <a href={notice.tuition.url} className="underline">{t(notice.tuition.label)}</a>
        : publicSchool ? <a className="underline" href={`https://www.edb.gov.hk/${locale}/student-parents/placement-assistance/about-placement-assistance/faq.html`}>{t("公營小學免學費")}</a> : t("該學年收費請向校方查詢")}</dd></div>
    </dl>
    {notice.note && ((!open && !callFirst) || notice.nextStep) && <p className="m-0 text-sm leading-relaxed">{t(notice.note)}</p>}
    <div className="mt-auto flex flex-wrap items-center gap-2">
      {open && notice.applicationUrl && <a className={action} href={notice.applicationUrl}>{t("網上申請")}</a>}
      {(open || callFirst) && notice.formUrl && <a className={action} href={notice.formUrl}>{t("下載申請表")}</a>}
      {open && notice.email && <a className={action} href={`mailto:${notice.email}`}>{t("電郵交表")}</a>}
      {notice.phone && <a className={action} href={`tel:+852${notice.phone}`}>{t("致電學校")} +852 {notice.phone.slice(0, 4)} {notice.phone.slice(4)}</a>}
      <a className={action} href={notice.sourceUrl}>{t("查看學校原文")} ↗</a>
      {notice.gradeGuideUrl && <a className={action} href={notice.gradeGuideUrl}>{t("按生日查年級")}</a>}
      {notice.guidanceUrl && <a className={action} href={notice.guidanceUrl}>{t("查看申請須知")} ↗</a>}
    </div>
    <span className="text-xs text-[var(--p-secondary)]">{notice.publishedOn && `${t("公告日期")} ${notice.publishedOn} · `}{t("資料記錄")} {notice.checkedOn}{notice.deadlineCheckedOn && t(` · 截止日覆核 ${notice.deadlineCheckedOn}`)}</span>
  </article>;
}

"use client";

import { secondaryInterviewGuides } from "@/lib/secondary-interview-guides";
import SchoolDecisionSummary from "@/components/schools/SchoolDecisionSummary";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AdSlot from "@/components/ads/AdSlot";
import ShortlistButton from "@/components/ShortlistButton";
import ReportVerificationPanel from "@/components/ReportVerificationPanel";
import ReportActionTimeline from "@/components/ReportActionTimeline";
import ReportFeedback from "@/components/ReportFeedback";
import ReportParentQuestions from "@/components/ReportParentQuestions";
import ReportCommutePanel from "@/components/ReportCommutePanel";
import ReportSourcePanel from "@/components/ReportSourcePanel";
import type { ReportCommuteInfo } from "@/lib/report-commute";
import type { ReportSourceReference } from "@/lib/report-sources";
import type { ReportSchoolProfileLink } from "@/lib/report-school-profiles";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { editorialHeroParts, enhanceReportHtml, enhanceReportTables, reportChapterItems, usesEditorialReportLayout } from "@/lib/report-html";
import { useReportTableOverflow } from "@/hooks/useReportTableOverflow";
import { downloadReportPdf } from "@/lib/report-pdf";

// 报告页渲染。语言由 URL 决定(/reports/** = 繁體,/cn/reports/** = 简体),
// 不再用浏览器端 toggle——那样 Google 抓不到简体版本。
export default function ReportViewer({
  slug,
  hero,
  body,
  premiumHtml,
  related = [],
  locale = "tc",
  schoolName,
  shortlistKind,
  gradeScope,
  commuteInfo,
  sourceReferences = [],
  schoolProfiles = [],
  quickFacts,
  faq,
  editorialDates,
}: {
  slug: string;
  hero: string;
  body: string;
  premiumHtml: string;
  related?: { slug: string; title: string }[];
  locale?: Locale;
  schoolName: string;
  gradeScope: "school" | "group" | "archive";
  shortlistKind: "primary" | "kindergarten" | "secondary";
  commuteInfo: ReportCommuteInfo;
  sourceReferences?: ReportSourceReference[];
  schoolProfiles?: ReportSchoolProfileLink[];
  quickFacts?: React.ReactNode;
  faq?: React.ReactNode;
  editorialDates?: { publishedAt?: string; updatedAt?: string };
}) {
  const z = (s: string) => L(s, locale);
  const editorialReport = usesEditorialReportLayout(slug);
  const spccLayoutSample = slug === "spcc-secondary";
  const reportBodyRef = useRef<HTMLDivElement>(null);
  const localizedBody = z(body);
  const localizedPremiumHtml = z(premiumHtml);
  const completeBody = `${localizedBody}\n${localizedPremiumHtml}`;
  const renderedBody = editorialReport
    ? enhanceReportHtml(completeBody, locale, true)
    : enhanceReportTables(completeBody, locale);
  const [chapterItems, setChapterItems] = useState(() => editorialReport ? reportChapterItems(renderedBody) : []);
  const [pdfBusy, setPdfBusy] = useState(false);

  useReportTableOverflow(reportBodyRef);

  // Only chapters present in the rendered DOM appear in the index.
  useEffect(() => {
    if (!editorialReport) return;
    const root = reportBodyRef.current;
    if (!root) return;

    const updateChapters = () => {
      const next = [...root.querySelectorAll<HTMLElement>(".editorial-chapter[id]")].flatMap((chapter) => {
        const heading = chapter.querySelector<HTMLElement>(".chapter-rail h2");
        if (!heading || !chapter.id) return [];
        const titleHeading = heading.cloneNode(true) as HTMLElement;
        titleHeading.querySelectorAll(".num, .cal-badge, .expert-tag").forEach((badge) => badge.remove());
        const title = titleHeading.textContent?.replace(/\s+/g, " ").trim();
        return title ? [{ id: chapter.id, title }] : [];
      });

      setChapterItems((current) => {
        if (current.length === next.length && current.every((item, index) => item.id === next[index]?.id && item.title === next[index]?.title)) {
          return current;
        }
        return next;
      });
    };

    updateChapters();
    const observer = new MutationObserver(updateChapters);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [editorialReport]);

  const cover = editorialReport ? editorialHeroParts(hero, localizedBody, locale, true, slug, gradeScope) : null;
  const admission = chapterItems.find(({ title }) => /招生|入學|入学|入讀|入读|報名|报名|收生/.test(title));
  const fee = chapterItems.find(({ title }) => /費用|费用|學費|学费|收費|收费/.test(title));
  const progression = chapterItems.find(({ title }) => /升中|升小|升學|升学|畢業去向|毕业去向/.test(title));
  const shortcuts = [
    { id: admission?.id, label: "怎样申请" },
    { id: fee?.id ?? (cover?.hasFee ? "report-key-facts" : undefined), label: "费用" },
    { id: progression?.id, label: shortlistKind === "primary" ? "升中去向" : shortlistKind === "kindergarten" ? "升小去向" : "升学出口" },
  ].filter((item, i, all) => item.id && all.findIndex((other) => other.id === item.id) === i);
  const interviewGuide = secondaryInterviewGuides[slug];
  const actions = (
    <div className="report-cover-actions report-screen-only">
      <ShortlistButton name={schoolName} kind={shortlistKind} href={`/reports/${slug}`} locale={locale} />
      {shortlistKind !== "secondary" && gradeScope === "school" && <a href={localeHref(`/compare?stage=${shortlistKind}&schools=report:${encodeURIComponent(slug)}`, locale)}>{z("比较学校")} <span aria-hidden="true">↗</span></a>}
      <a href={localeHref("/shortlist", locale)}>{z("我的候选")} <span aria-hidden="true">→</span></a>
    </div>
  );

  async function handleDownloadPdf() {
    if (pdfBusy) return;
    setPdfBusy(true);
    try {
      await downloadReportPdf(slug, schoolName, locale);
    } catch (error) {
      const errorDetails = error instanceof Event
        ? {
            type: error.type,
            target: error.target instanceof HTMLImageElement
              ? {
                  src: error.target.currentSrc.slice(0, 96),
                  width: error.target.width,
                  height: error.target.height,
                }
              : String(error.target),
          }
        : error instanceof Error
          ? { name: error.name, message: error.message }
          : String(error);
      console.error("Report PDF export failed", errorDetails);
      window.alert(z("PDF 生成失败，请刷新页面后重试。"));
    } finally {
      setPdfBusy(false);
    }
  }

  const layoutSample = slug === "our-ladys-kindergarten";
  const profileLinks = (
    <ul className="m-0 mt-1 flex list-none flex-wrap gap-x-5 gap-y-1 p-0">
      {schoolProfiles.map((profile) => <li key={profile.href}>
        <a href={localeHref(profile.href, locale)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--p-fg)] underline underline-offset-4">
          {z(profile.name)}<span className="text-xs font-normal text-[var(--p-secondary)]">{z(profile.district)} →</span>
        </a>
      </li>)}
    </ul>
  );
  const supplementaryTools = (
    <div className="report-screen-only report-supplementary-tools">
      <div className="mb-5">
        <ShortlistButton
          name={schoolName}
          kind={shortlistKind}
          href={`/reports/${slug}`}
          locale={locale}
        />
      </div>
      {shortlistKind === "primary" && <nav aria-label={z("小一派位工具")} className="mb-5 flex flex-wrap gap-x-5">
        <a className="inline-flex min-h-11 items-center underline" href={localeHref("/tools/p1-school-net", locale)}>{z("查官津小一校网名单")}</a>
        <a className="inline-flex min-h-11 items-center underline" href={localeHref("/tools/p1-simulator", locale)}>{z("试排甲、乙部志愿")}</a>
      </nav>}
      <ReportVerificationPanel body={localizedBody} kind={shortlistKind} locale={locale} />
      <ReportActionTimeline body={localizedBody} locale={locale} />
      {gradeScope==="school"&&<ReportFeedback slug={slug} locale={locale}/>}
      <ReportParentQuestions schoolName={schoolName} locale={locale} />
      <ReportCommutePanel info={commuteInfo} locale={locale} />
    </div>
  );

  return (
    <main className={`w-full report-document-page${editorialReport ? " report-page--editorial" : ""}${layoutSample ? " report-page--layout-sample" : ""}${spccLayoutSample ? " report-page--spcc-layout-sample" : ""}`} data-report-slug={slug}>
      <SiteHeader locale={locale} />
      {/* 所有报告章节均公开展示；付费标记只保留在历史数据中，不再作为访问限制。 */}
      {cover ? (
        <div className="report-article">
          <section className="shell hero report-parent-cover">
            <div dangerouslySetInnerHTML={{ __html: cover.heading }} />
            {actions}
            {shortcuts.length > 0 && <nav aria-label={z("择校重点")} className="report-cover-jumps report-screen-only">
              {shortcuts.map(({ id, label }) => <a key={id} href={`#${id}`}>{z(label)} <span aria-hidden="true">↓</span></a>)}
            </nav>}
            <SchoolDecisionSummary slug={slug} locale={locale} />
            {quickFacts}
            {cover.factsRibbon && <div id="report-key-facts" dangerouslySetInnerHTML={{ __html: cover.factsRibbon }} />}
          </section>
        </div>
      ) : (
        <>
          <div className="report-article" dangerouslySetInnerHTML={{ __html: z(hero) }} />
          <div className="mx-auto max-w-[960px] px-4">
            {actions}
            {quickFacts}
          </div>
        </>
      )}
        <div className={`report-page__content mx-auto max-w-[960px] px-4 pb-24${editorialReport ? " report-editorial__content" : ""}`}>
        {interviewGuide && <a className="my-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={localeHref(`/blog/${interviewGuide}`, locale)}>
          {z(schoolName + " 2027/28中一收生準則與面試安排")} →
        </a>}
        {editorialDates && <p className="my-5 text-sm leading-7 text-[var(--p-secondary)]" data-report-editorial-dates="">
          {z("首次發布")}：{editorialDates.publishedAt ? <time dateTime={editorialDates.publishedAt}>{editorialDates.publishedAt}</time> : z("未確認")}
          {editorialDates.updatedAt && <> · {z("內容修訂")}：<time dateTime={editorialDates.updatedAt}>{editorialDates.updatedAt}</time></>}
          <br />{z("適用學年以各項來源為準。")}{" "}<a href={localeHref("/about/data-methodology", locale)} className="underline underline-offset-4">{z("審核與更正方法")}</a>
        </p>}
        <div data-nosnippet="" className="report-export-actions report-screen-only mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-[var(--p-secondary)]">{z("完整报告可打印或保存为 PDF")}</div>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={pdfBusy}
            className="inline-flex min-h-11 items-center justify-center border border-[#0F766E] bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0B5F59] disabled:cursor-wait disabled:opacity-70"
          >
            {pdfBusy ? z("正在生成 PDF…") : z("下载为 PDF")}
          </button>
        </div>
        {schoolProfiles.length > 0 && <nav className="report-screen-only mb-5 rounded-lg border border-[var(--p-gray-300)] px-4 py-3" aria-label={z("學校簡明資料")}>
          <p className="m-0 text-xs text-[var(--p-secondary)]">{z("學校簡明資料 · 核對基本資料與官方來源")}</p>
          {schoolProfiles.length === 1 ? profileLinks : <details className="mt-1">
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-[var(--p-fg)]">{z(`查看 ${schoolProfiles.length} 所對應學校`)}</summary>
            {profileLinks}
          </details>}
        </nav>}
        <details className="mb-6 border border-[var(--p-gray-300)] bg-[var(--p-gray-50)] px-4 py-3 sm:px-5">
          <summary className="cursor-pointer text-sm font-bold text-[var(--p-fg)]">
            {L("資料與評價標示說明", locale)}
          </summary>
          <p className="mt-2 text-xs leading-6 text-[var(--p-secondary)]">
            {L("報告把可核對資料、平台分析、公開分享和待核內容分開；標示只說明資料性質，不代表錄取機會。", locale)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {[
              ["可核對資料", "教育局、學校或其他公開來源可查"],
              ["平台分析", "港學荟整理的比較和判斷"],
              ["公開分享", "家長或公開討論中的個別經驗"],
              ["待核", "尚未有足夠來源確認"],
            ].map(([label, description]) => (
              <span
                key={label}
                className="border border-[var(--p-gray-300)] bg-[var(--p-bg)] px-2.5 py-1.5 text-[var(--p-secondary)]"
                title={L(description, locale)}
              >
                <strong className="text-[var(--p-fg)]">{L(label, locale)}</strong>
                <span className="ml-1">· {L(description, locale)}</span>
              </span>
            ))}
          </div>
        </details>
        <div className={editorialReport ? "report-layout" : undefined}>
          {editorialReport && (
            <nav
              className={`toc${chapterItems.length === 1 ? " toc--single" : chapterItems.length === 2 ? " toc--two" : ""}`}
              aria-label={L("报告目录", locale)}
            >
              <div className="toc-title">{L("目录", locale)}</div>
              <ol>
                {chapterItems.map((chapter, index) => (
                  <li key={chapter.id}>
                    <a href={`#${chapter.id}`}>
                      <span className="report-toc__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                      <span>{chapter.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <article ref={reportBodyRef} className={editorialReport ? "report-document report-content" : "report-document"}>
            <div className="report-body" dangerouslySetInnerHTML={{ __html: renderedBody }} />
          </article>
        </div>

        <AdSlot placement="report_mid" locale={locale} />
        <ReportSourcePanel sources={sourceReferences} locale={locale} />
        <section data-nosnippet="" className="report-contact-cta" aria-label={z("微信及 WhatsApp 咨询")}>
          <div className="report-contact-cta__copy">
            <p className="report-contact-cta__eyebrow">{z("港学荟 · 家长择校支持")}</p>
            <h2>{z("择校与插班咨询")}</h2>
          </div>
          <div className="report-contact-cta__channels">
            <div className="report-contact-cta__channel">
              <Image
                src="/brand/wechat-qr.jpg"
                alt={z("微信二维码：扫码添加为朋友")}
                width={630}
                height={630}
                unoptimized
                className="report-contact-cta__qr"
              />
              <span>{z("微信")}</span>
            </div>
            <div className="report-contact-cta__channel">
              <Image
                src="/brand/whatsapp-qr.jpg"
                alt={z("WhatsApp 联系二维码")}
                width={515}
                height={515}
                unoptimized
                className="report-contact-cta__qr"
              />
              <span>WhatsApp</span>
            </div>
          </div>
        </section>
        {supplementaryTools}

        {related.length > 0 && (
          <section className={`mt-14 border-t border-black/15 pt-7 dark:border-white/15${editorialReport ? " report-editorial__related" : ""}`}>
            <h2 className="font-serif text-xl font-bold text-[var(--p-gray-900)] dark:text-[var(--p-gray-100)]">
              {L("相关报告", locale)}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {related.map((r) => (
                <a
                  key={r.slug}
                  href={localeHref(`/reports/${r.slug}`, locale)}
                  className="block rounded-xl border border-black/10 bg-[var(--p-bg)] p-4 text-sm font-medium leading-snug text-[var(--p-gray-800)] no-underline transition-colors hover:border-black/25 hover:bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.04] dark:text-[var(--p-gray-200)] dark:hover:bg-white/[0.07]"
                >
                  {L(r.title, locale)}
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
      {faq}
      <SiteFooter locale={locale} />
    </main>
  );
}

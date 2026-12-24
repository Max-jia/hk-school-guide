import Link from "next/link";
import { L, localeHref, type Locale } from "@/lib/i18n";
import blogMeta from "@/content/blog-meta.json";

const ADMISSION_LINKS = [
  { label: "小学插班公告", href: "/tools/primary-transfer" },
  { label: "439校中学语言与DSE透明度", href: "/lists/secondary-emi-dse-2026" },
  { label: "708校幼稚园停办与K1空缺", href: "/lists/kg-closures-vacancies" },
  { label: "93所直私小学五年学费变化", href: "/lists/primary-fee-changes" },
  { label: "36网小一乙部派位两年实录", href: "/lists/p1-allocation-2025" },
  { label: "小一校网逐网分析", href: "/blog/topics/school-net-primary" },
  { label: "2027/28 小一派位指南", href: "/blog/hk-p1-admission-guide-2027" },
  { label: "2027/28 中一自行分配指南", href: "/blog/secondary-discretionary-guide" },
  { label: "2027/28 入学报名日历 (.ics)", href: "/tools/admissions-calendar-2027" },
];

const PLANNING_LINKS = [
  { label: "地址／屋苑查校网地图", href: "/tools/school-net-map" },
  { label: "2027/28 中一自行分配配对器", href: "/tools/s1-discretionary-matcher" },
  { label: "一条龙／直属／联系升中图谱", href: "/tools/primary-to-secondary-pathways" },
  { label: "15年升学真实学费总账计算机", href: "/tools/hk-education-cost-calculator" },
  { label: "香港国际学校学费与债券对比器", href: "/tools/international-school-fees" },
  { label: "2027 DSE与JUPAS八大计分器", href: "/tools/dse-jupas-calculator" },
  { label: "2026 香港八大 JUPAS 收生分数", href: "/jupas-scores" },
  { label: "小一志愿结构模拟器", href: "/tools/p1-simulator" },
  { label: "屋苑及门牌查校网", href: "/estates" },
  { label: "按地区和学段查学校与榜单", href: "/lists" },
  { label: "学校深度报告索引", href: "/reports" },
];

export default function SiteFooter({ locale = "tc" }: { locale?: Locale }) {
  return (
    <footer className="mt-15 font-sans">
      <div className="mx-auto mb-24 mt-8 max-w-[1280px] px-4 pb-16">
        <div className="mb-16 text-center">
          <p className="mx-auto max-w-[900px] text-xl font-bold text-[var(--p-fg)] md:text-[28px]">
            {L("香港择校，先看数据。", locale)}
            <br />
            {L("学校资料列明公开来源与年份；平台评级只作选校参考。", locale)}
          </p>
        </div>
        <div className="flex flex-col items-stretch justify-between gap-12 md:flex-row">
          {/* CTA 贴纸卡 */}
          <div data-nosnippet="" className="flex w-full flex-col gap-12 md:w-2/3 md:flex-row md:gap-12">
            <section className="flex w-full flex-col items-center md:w-1/2 md:items-start">
              <div className="img-wrapper">
                <a href={localeHref("/blog", locale)}>
                  <img
                    src="/stickers/popular@2x.png"
                    width={320}
                    height={320}
                    loading="lazy"
                    decoding="async"
                    alt={L("看全部热文", locale)}
                    className="w-full max-w-[180px] rotate-2 transition-transform duration-100 hover:rotate-0 hover:scale-105"
                  />
                </a>
              </div>
              <p className="mt-4 text-center text-sm text-[var(--p-fg)] md:text-left">
                <a
                  href={localeHref("/blog", locale)}
                  className="inline-block py-2 -my-2 font-bold text-[var(--p-fg)] no-underline underline decoration-2 underline-offset-4"
                >
                  {L(`看全部 ${(blogMeta as unknown[]).length} 篇热文`, locale)}
                </a>
                <span className="arrow inline-block h-[18px] w-[18px] translate-x-[-4px] translate-y-[4px]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M7 7h10v10" />
                    <path d="M7 17 17 7" />
                  </svg>
                </span>
                <br />
                <span className="text-[var(--p-secondary)]">
                  {L("计分制、校网排名、叩门信", locale)}
                  <br />
                  {L("按问题查阅，直接可读", locale)}
                </span>
              </p>
            </section>
            <section className="flex w-full flex-col items-center md:w-1/2 md:items-start">
              <div className="img-wrapper">
                <a href={localeHref("/tools", locale)}>
                  <img
                    src="/stickers/your_input@2x.png"
                    width={320}
                    height={320}
                    loading="lazy"
                    decoding="async"
                    alt={L("开始匹配", locale)}
                    className="w-full max-w-[180px] -rotate-2 transition-transform duration-100 hover:rotate-0 hover:scale-105"
                  />
                </a>
              </div>
              <p className="mt-4 text-center text-sm text-[var(--p-fg)] md:text-left">
                <a
                  href={localeHref("/tools", locale)}
                  className="inline-block py-2 -my-2 font-bold text-[var(--p-fg)] no-underline underline decoration-2 underline-offset-4"
                >
                  {L("开始择校匹配", locale)}
                </a>
                <span className="arrow inline-block h-[18px] w-[18px] translate-x-[-4px] translate-y-[4px]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M7 7h10v10" />
                    <path d="M7 17 17 7" />
                  </svg>
                </span>
                <br />
                <span className="text-[var(--p-secondary)]">
                  {L("输入校网、预算、孩子性格", locale)}
                  <br />
                  {L("按校网、预算与家庭条件筛选", locale)}
                </span>
              </p>
            </section>
          </div>

          {/* 双列贴纸链接 */}
          <div className="flex w-full gap-8 md:w-1/3">
            <div className="w-1/2">
              <h4 className="font-mono text-xs uppercase text-[var(--p-fg)]">{L("入学指南", locale)}</h4>
              <ul className="m-0 mt-2 list-none p-0">
                {ADMISSION_LINKS.map((l) => (
                  <li key={l.href} className="mb-1.5">
                    <a
                      href={localeHref(l.href, locale)}
                      className="py-1 -my-1 text-sm font-bold text-[var(--p-fg)] no-underline transition-colors duration-100 hover:underline hover:underline-offset-2"
                    >
                      {L(l.label, locale)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="w-1/2">
              <h4 className="font-mono text-xs uppercase text-[var(--p-fg)]">{L("选校与预算", locale)}</h4>
              <ul className="m-0 mt-2 list-none p-0">
                {locale === "sc" && <li><Link className="hover:underline" href="/cn/new-arrivals">内地家庭来港入学与租房选校</Link></li>}
                {PLANNING_LINKS.map((l) => (
                  <li key={l.href} className="mb-1.5">
                    <a
                      href={localeHref(l.href, locale)}
                      className="py-1 -my-1 text-sm font-bold text-[var(--p-fg)] no-underline transition-colors duration-100 hover:underline hover:underline-offset-2"
                    >
                      {L(l.label, locale)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 底部旋转 wordmark + 免责声明 */}
        <div className="mt-16 flex flex-col items-center gap-4">
          <span className="-rotate-2 text-3xl font-bold text-[var(--p-fg)] transition-transform duration-100 hover:rotate-0 hover:scale-105">
            {L("港学荟", locale)}
          </span>
          <p className="text-center text-sm text-[var(--p-secondary)]">
            {L("评级与数据为参考（非官方）· 数据来源：香港教育局 CHSC", locale)}{" · "}
            <a className="underline" href={localeHref("/about", locale)}>{L("关于港学荟", locale)}</a>{" · "}
            <a className="underline" href={localeHref("/about/data-methodology", locale)}>{L("资料来源与评估方法", locale)}</a>{" · "}
            <a className="underline" href={localeHref("/contact", locale)}>{L("联络与更正", locale)}</a>{" · "}
            <a className="underline" href={localeHref("/partners", locale)}>{L("商务合作", locale)}</a>{" · "}
            <a className="underline" href={localeHref("/privacy", locale)}>{L("隐私说明", locale)}</a>{" · "}
            <a className="underline" href={localeHref("/terms", locale)}>{L("使用与引用条款", locale)}</a>{" · "}
            <Link className="underline" href="/en">English Hub (/en)</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

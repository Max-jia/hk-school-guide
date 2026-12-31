import Link from "next/link";
import type { ReactNode } from "react";
import { EDUCATION_DATA_CATALOGS, isCatalogDataset } from "@/lib/structured-data";

export function EnAnswerCapsule({
  title,
  bullets,
}: {
  title: string;
  bullets: string[];
}) {
  return (
    <section
      aria-label="Key Takeaways"
      className="my-6 rounded-xl border border-black/15 bg-stone-50/85 p-5 dark:border-white/15 dark:bg-white/5"
    >
      <h2 className="font-serif text-lg font-bold text-[var(--p-fg)]">{title}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-[var(--p-fg)]">
        {bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    </section>
  );
}

export function EnFaqSection({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  if (!items.length) return null;
  return (
    <section id="faq" className="mt-12 border-t border-black/10 pt-8 dark:border-white/10">
      <h2 className="mb-4 font-serif text-2xl font-bold text-[var(--p-fg)]">
        Frequently Asked Questions
      </h2>
      <div className="divide-y divide-black/10 dark:divide-white/10">
        {items.map((item) => (
          <details key={item.question} className="py-3.5" open>
            <summary className="cursor-pointer font-semibold text-[var(--p-fg)]">
              {item.question}
            </summary>
            <p className="mt-2 text-sm leading-7 text-[var(--p-secondary)]">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function EnglishShell({
  children,
  breadcrumbs,
  tcHref = "/",
  scHref = "/cn",
}: {
  children: ReactNode;
  breadcrumbs?: { name: string; href?: string }[];
  tcHref?: string;
  scHref?: string;
}) {
  return (
    <div className="flex min-h-screen w-full min-w-0 max-w-full flex-col bg-[var(--p-bg)] text-[var(--p-fg)]">
      <header className="border-b border-black/10 bg-[var(--p-bg)]/95 dark:border-white/10">
        <div className="mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Link href="/en" className="font-serif text-xl font-bold tracking-tight no-underline">
            HK School Guide <span className="font-mono text-xs font-normal text-[var(--p-secondary)]">hkschool.guide</span>
          </Link>
          <nav aria-label="Primary English Navigation" className="flex flex-wrap items-center gap-4 text-sm">
            <Link href="/en#datasets" className="hover:underline underline-offset-4">
              Datasets
            </Link>
            <Link href="/en/international-schools" className="hover:underline underline-offset-4">
              International Schools
            </Link>
            <Link href="/en#guides" className="hover:underline underline-offset-4">
              Admissions Guides
            </Link>
            <Link href="/en#districts" className="hover:underline underline-offset-4">
              18 Districts
            </Link>
            <span className="text-[var(--p-secondary)]" aria-hidden="true">|</span>
            <Link href={tcHref} className="rounded border border-black/15 px-2.5 py-1 text-xs hover:bg-black/5 dark:border-white/15">
              繁體中文
            </Link>
            <Link href={scHref} className="rounded border border-black/15 px-2.5 py-1 text-xs hover:bg-black/5 dark:border-white/15">
              简体中文
            </Link>
          </nav>
        </div>
      </header>

      <main className="w-full min-w-0 max-w-full flex-1">
        <div className="mx-auto max-w-[1080px] min-w-0 px-4 py-8">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--p-secondary)]">
              {breadcrumbs.map((crumb, index) => (
                <span key={crumb.name} className="inline-flex items-center gap-2">
                  {index > 0 && <span aria-hidden="true">/</span>}
                  {crumb.href ? (
                    <Link href={crumb.href} className="hover:underline underline-offset-4">
                      {crumb.name}
                    </Link>
                  ) : (
                    <span className="text-[var(--p-fg)]">{crumb.name}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          {children}
        </div>
      </main>

      <footer className="mt-16 border-t border-black/10 py-10 text-sm text-[var(--p-secondary)] dark:border-white/10">
        <div className="mx-auto max-w-[1080px] space-y-4 px-4">
          <p className="font-semibold text-[var(--p-fg)]">
            HK School Guide (hkschool.guide) — Independent Hong Kong Education Open Data
          </p>
          <p className="max-w-3xl text-xs leading-6">
            Sources include the Education Bureau, the Committee on Home-School Co-operation, the Legislative Council, and individual schools and universities. When citing a figure, link to the dataset and give the year, denominator and original source.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
            <Link href="/en" className="underline underline-offset-4">English Hub (/en)</Link>
            <Link href="/about" className="underline underline-offset-4">About (TC)</Link>
            <Link href="/about/data-methodology" className="underline underline-offset-4">Data Methodology</Link>
            <Link href="/contact" className="underline underline-offset-4">Contact &amp; Corrections</Link>
            <Link href="/partners" className="underline underline-offset-4">Partners &amp; Media Kit</Link>
            <Link href="/privacy" className="underline underline-offset-4">Privacy</Link>
            <Link href="/terms" className="underline underline-offset-4">Terms (CC BY-NC 4.0)</Link>
            {isCatalogDataset(tcHref) && EDUCATION_DATA_CATALOGS.map(({ platform, url }) => (
              <a key={url} href={url} className="underline underline-offset-4">
                Our datasets on {platform}
              </a>
            ))}
            <a href="/llms.txt" className="underline underline-offset-4">llms.txt</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

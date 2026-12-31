import { L, localeHref, type Locale } from "@/lib/i18n";
import { schoolEvidence, type Evidence } from "@/lib/school-evidence";
import type { PilotSchool } from "@/lib/school-directory-pilot";

export function EvidenceBlock({ entry, locale, id }: { entry: Evidence; locale: Locale; id: string }) {
  const t = (s: string) => L(s, locale);
  return (
    <section id={id} aria-labelledby={id+"-title"} className="my-5 min-w-0 scroll-mt-24 rounded-xl border border-stone-300 bg-stone-50 p-4 text-sm leading-6 text-stone-900 sm:p-5 dark:border-white/20 dark:bg-white/5 dark:text-stone-100">
      <h2 id={id+"-title"} className="!m-0 !border-0 !p-0 font-serif text-lg font-bold">{t(entry.title)}</h2>
      {entry.lines.map(line => <p key={line} className="!mb-0 !mt-2 [overflow-wrap:anywhere]">{t(line)}</p>)}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-stone-300 pt-2 text-xs font-semibold dark:border-white/20">
        {entry.links.map(([label, href]) => <a key={label} className="inline-flex min-h-8 items-center underline underline-offset-4" href={href.startsWith("/") ? localeHref(href, locale) : href}>{t(label)}</a>)}
        <a className="ms-auto inline-flex min-h-8 items-center text-stone-600 underline underline-offset-4 dark:text-stone-300" href={"#" + id}>{t("本段連結")}</a>
      </div>
    </section>
  );
}

export default function SchoolEvidence({ school, locale }: { school: PilotSchool; locale: Locale }) {
  const entry = schoolEvidence(school);
  return entry ? <EvidenceBlock id="school-evidence" entry={entry} locale={locale} /> : null;
}

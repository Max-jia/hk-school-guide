import { L, localeHref, type Locale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import { serializeJsonLd } from "@/lib/structured-data";

export type ParentQuestion = { question: string; answer: string };

export default function ParentFaq({ items, locale, path, alreadyVisible = [] }: {
  items: ParentQuestion[]; alreadyVisible?: string[]; locale: Locale; path: string;
}) {
  if (!items.length) return null;
  const questions = items.map(({ question, answer }) => ({ question: L(question, locale), answer: L(answer, locale) }));
  const url = SITE_URL + localeHref(path, locale);
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", "@id": url + "#parent-faq", url,
    mainEntity: questions.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) };
  const pending = questions.filter(q => !alreadyVisible.includes(q.question));
  const script = <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />;
  if (!pending.length) return script;
  return <section id="parent-faq" className="mx-auto my-8 max-w-3xl px-4">
    <h2 className="mb-3 font-serif text-2xl font-bold">{L("家長常問", locale)}</h2>
    {pending.map(({ question, answer }) => <details key={question} className="border-b border-stone-300 py-3">
      <summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-2 leading-7">{answer}</p>
    </details>)}
    {script}
  </section>;
}

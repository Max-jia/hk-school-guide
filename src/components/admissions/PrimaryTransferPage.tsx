import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { L, languageAlternates, localeHref, type Locale } from "@/lib/i18n";
import records from "@/content/admissions/transfer-notices.json";
import { countTransferSchools, type TransferNotice } from "@/lib/admissions/transfers";
import TransferWorkspace from "./TransferWorkspace";

const path = "/tools/primary-transfer";
const title = "香港小學插班公告｜小二至小六申請及截止日期";
const description = "按學年、地區和年級找插班學校，查看各輪收表日期、筆試面試安排、校務處電話和校方原文。";
export function transferMetadata(locale: Locale) {
  return { title: L(title, locale), description: L(description, locale),
    alternates: { canonical: localeHref(path, locale), languages: languageAlternates(path) } };
}

export default function PrimaryTransferPage({locale}: {locale: Locale}) {
  const t = (s: string) => L(s, locale);
  const schools = countTransferSchools(records);
  const campuses = new Set(records.map(row => row.campusId)).size;
  return <><SiteHeader locale={locale}/>
    <main className="mx-auto min-w-0 max-w-5xl px-4 pb-16 sm:px-8">
      <header className="mb-6 border-b border-stone-300 py-7">
        <a href={localeHref("/tools", locale)} className="text-sm underline">{t("選校工具")}</a>
        <h1 className="mt-4 font-serif text-3xl font-bold sm:text-5xl">{t("小學插班公告")}</h1>
        <p className="mt-4 leading-7">{t("先選入讀學年，再選孩子轉校後就讀的年級。想在下學期轉校，選本學年；打算暑假後轉校，選下一學年。")}</p>
        <p className="my-3 text-sm">{t(`收錄 ${schools} 所學校、${campuses} 個校區、${records.length} 輪公告，含已截止輪次。學校收表不代表該級有空位。沒有截止日的公告，若上次核對已超過七天，會先列作待確認。`)}</p>
        <a className="underline" href={localeHref("/blog/primary-transfer-guide", locale)}>{t("插班要準備哪些文件？")}</a>
      </header>
      <TransferWorkspace notices={records as TransferNotice[]} locale={locale}/>
    </main><SiteFooter locale={locale}/></>;
}

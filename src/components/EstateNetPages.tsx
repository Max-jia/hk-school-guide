import { EstateEvidence } from "@/components/SelectionEvidence";
import Link from "next/link";
import type { Metadata } from "next";
import SchoolListSearch from "@/components/SchoolListSearch";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import EstateAddressTable from "@/components/EstateAddressTable";
import { primaryNetArticles } from "@/lib/blog-clusters";
import { L, languageAlternates, localeHref, otherLocale, type Locale } from "@/lib/i18n";
import { buildOgImageUrl } from "@/lib/og-image";
import { breadcrumbJsonLd, jsonLdGraph, serializeJsonLd, webPageJsonLd } from "@/lib/structured-data";
import {
  checkedOn,
  estatePath,
  estates,
  getEstate,
  officialAddressData,
  officialBoundaryData,
  officialSchoolNetMap,
  officialSchoolNets,
  schoolYear,
  type Estate,
} from "@/lib/estate-school-nets";

const card = "rounded-2xl border border-[var(--p-gray-300)] bg-[var(--p-card)] p-5 sm:p-6";
const prominent = "text-[var(--p-fg)] underline decoration-[var(--p-purple)] underline-offset-4 hover:decoration-2";
const muted = "text-[var(--p-secondary)]";
const frame = "mx-auto w-full max-w-5xl px-4 pb-16 pt-8 text-[var(--p-fg)] sm:px-8 sm:pt-12";

function addressText(value: string, locale: Locale) {
  return locale === "tc" ? value : L(value, locale);
}

function yearNetLabel(nets: string[], locale: Locale) {
  return L(nets.map(net => `${net}校網`).join("、"), locale);
}

export function estateMetadata(locale: Locale, estate?: Estate): Metadata {
  const path = estate ? `${estatePath}/${estate.slug}` : estatePath;
  const title = estate
    ? `${estate.name}小一校網｜${yearNetLabel(estate.nets, locale)}、樓座及門牌 ${schoolYear}`
    : `香港熱門屋苑小一校網查詢｜按樓座及門牌查 ${schoolYear}`;
  const description = estate
    ? `${estate.summary}${schoolYear} 小一選校可查已核地址、官立及資助小學名單、校網攻略和乙部填表工具。`
    : `按香港屋苑、期數、樓座和門牌查 ${schoolYear} 小一校網。可查看已核地址、官立及資助小學名單和統一派位乙部填表工具。`;
  const ogImage = estate
    ? buildOgImageUrl({
        title: addressText(`${estate.name}小一校網`, locale),
        badge: addressText(`${yearNetLabel(estate.nets, locale)} · ${estate.area}`, locale),
        sub: estate.english || addressText(estate.summary, locale),
        meta: addressText(`${schoolYear} 屋苑門牌核對 · ${estate.checkedOn ?? checkedOn}`, locale),
        locale,
      })
    : buildOgImageUrl({
        title: addressText("香港 300 熱門屋苑小一校網核對", locale),
        badge: addressText(`${schoolYear} 門牌及樓座資料庫`, locale),
        sub: addressText("按屋苑期數、街道與門牌查實小一校網與官津小學名單", locale),
        meta: addressText(`官方資料核對 ${checkedOn}`, locale),
        locale,
      });
  return {
    title: addressText(title, locale),
    description: addressText(description, locale),
    alternates: { canonical: localeHref(path, locale), languages: languageAlternates(path) },
    openGraph: {
      title: addressText(title, locale),
      description: addressText(description, locale),
      url: localeHref(path, locale),
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: addressText(title, locale),
      description: addressText(description, locale),
      images: [ogImage],
    },
  };
}

export function EstateNetIndex({ locale }: { locale: Locale }) {
  const indexSchema = jsonLdGraph(locale, [
    {
      ...webPageJsonLd({
        path: estatePath,
        title: `香港熱門屋苑小一校網查詢｜${schoolYear}`,
        description: `按香港屋苑、期數、樓座和門牌查 ${schoolYear} 小一校網。`,
        locale,
        type: "CollectionPage",
      }),
      dateModified: checkedOn,
    },
    breadcrumbJsonLd(
      estatePath,
      [
        { name: "首頁", path: "/" },
        { name: "按屋苑查小一校網", path: estatePath },
      ],
      locale,
    ),
  ]);

  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(indexSchema) }}
    />
    <SiteHeader locale={locale} />
    <main className={frame}>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link className={prominent} href={localeHref("/tools/p1-school-net", locale)}>{L("小一校網及學校名單", locale)}</Link>
        <Link className={prominent} href={localeHref(estatePath, otherLocale(locale))}>{locale === "tc" ? "简体" : "繁體"}</Link>
      </div>
      <header className="mt-6 max-w-3xl">
        <p className="text-sm font-semibold">{schoolYear} {L("學年", locale)}</p>
        <h1 className="mt-2 font-serif text-3xl font-bold leading-tight sm:text-5xl">{L("按屋苑查小一校網", locale)}</h1>
        <p className={`mt-4 leading-relaxed ${muted}`}>{L("選屋苑後，用住址證明上的期數、樓座和門牌核對。每頁附已核地址、校網攻略、官津小學名單和乙部填表入口。兩個屋苑即使同用一個港鐵站作地標，所屬校網也可能不同。", locale)}</p>
        <div className="mt-4">
          <a
            href={localeHref("/tools/school-net-map", locale)}
            className="inline-block rounded-lg border-2 border-[var(--p-fg)] bg-[var(--p-card)] px-4 py-2 text-sm font-semibold underline"
          >
            {L("找不到屋苑？改用「香港地址一鍵查校網與 36 校網互動地圖」即時定位 →", locale)}
          </a>
        </div>
      </header>
      <SchoolListSearch columns label={L("輸入屋苑、街道或門牌", locale)} all={L("全部校網",locale)}
        reset={L("重設",locale)} empty={L("沒有相符記錄，請減少搜尋字。",locale)} unit={L("個屋苑",locale)}
        entries={estates.map(e => {
          const line = [e.name, e.area, ...new Set(e.addresses.map(a => a.street + a.numbers + (a.numbers ? "號" : "")))].join("｜");
          return { text: [line, L(line,"sc"), e.english, e.nets.join("｜")].join("｜"), group: e.nets.map(n => L(n + "校網", locale)).join("/") };
        })}>
        {estates.map(estate => (
          <li key={estate.slug}>
            <Link href={localeHref(`${estatePath}/${estate.slug}`, locale)} className={`${card} group block h-full hover:border-[var(--p-purple)]`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-semibold group-hover:underline">{addressText(estate.name, locale)}</h2>
                <span className="text-sm font-semibold">{yearNetLabel(estate.nets, locale)}</span>
              </div>
              <p className={`mt-1 text-sm ${muted}`}>{addressText(estate.area, locale)} · {estate.english}</p>
              <p className="mt-2 text-sm leading-relaxed">{addressText(estate.summary, locale)}</p>
            </Link>
          </li>
        ))}
      </SchoolListSearch>
    </main>
    <SiteFooter locale={locale} />
    </>
  );
}

export function EstateNetDetail({ estate, locale }: { estate: Estate; locale: Locale }) {
  const path = `${estatePath}/${estate.slug}`;
  const netLabel = yearNetLabel(estate.nets, locale);
  const related = (estate.relatedSlugs ?? []).map(getEstate).filter(estate => estate !== undefined);
  const detailSchema = jsonLdGraph(locale, [
    {
      ...webPageJsonLd({
        path,
        title: `${estate.name}小一校網`,
        description: estate.summary,
        locale,
      }),
      dateModified: estate.checkedOn ?? checkedOn,
    },
    breadcrumbJsonLd(
      path,
      [
        { name: "首頁", path: "/" },
        { name: "按屋苑查小一校網", path: estatePath },
        { name: estate.name, path },
      ],
      locale,
    ),
  ]);

  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(detailSchema) }}
    />
    <SiteHeader locale={locale} />
    <main className={frame}>
      <nav className="flex flex-wrap items-center justify-between gap-3 text-sm" aria-label={L("屋苑校網", locale)}>
        <Link className={prominent} href={localeHref(estatePath, locale)}>{L("全部屋苑", locale)}</Link>
        <Link className={prominent} href={localeHref(path, otherLocale(locale))}>{locale === "tc" ? "简体" : "繁體"}</Link>
      </nav>
      <header className="mt-6 max-w-3xl">
        <p className="text-sm font-semibold">{schoolYear} {L("學年", locale)} · {addressText(estate.area, locale)}</p>
        <h1 className="mt-2 font-serif text-3xl font-bold leading-tight sm:text-5xl">{addressText(`${estate.name}小一校網`, locale)}</h1>
        <p className={`mt-2 text-sm ${muted}`}>{estate.english} · {L("核對日期", locale)} {estate.checkedOn ?? checkedOn}</p>
        <p className="mt-4 text-xl font-semibold">{netLabel}</p>
        <p className="mt-2 leading-relaxed">{addressText(estate.summary, locale)}</p>
        <p className={`mt-2 leading-relaxed ${muted}`}>{addressText(estate.note, locale)}</p>
        <a className={`mt-3 inline-block text-sm ${prominent}`} href="#address-lookup">{L("跳到樓座和門牌", locale)}</a>
        {related.length > 0 && (
          <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-2 text-sm">
            <span className={muted}>{L("一併核對", locale)}</span>
            {related.map(item => (
              <Link key={item.slug} className={prominent} href={localeHref(`${estatePath}/${item.slug}`, locale)}>
                {addressText(item.name, locale)} · {yearNetLabel(item.nets, locale)}
              </Link>
            ))}
          </div>
        )}
      </header>

      <aside
        aria-label={L("核心結論", locale)}
        className="mt-6 rounded-xl border-l-4 border-[var(--p-purple)] bg-purple-50/60 p-4 text-sm leading-relaxed text-[var(--p-fg)]"
      >
        <p className="m-0">
          <strong>{L("核心結論：", locale)}</strong>
          {L(
            `依香港教育局 2027/28 官方校網界線與政府地址資料（核對日期 ${estate.checkedOn ?? checkedOn}），${estate.name}已核紀錄屬「${estate.nets.map((n) => `${n}校網`).join("、")}」（現列 ${estate.addresses.length} 條樓座／門牌）；小一統一派位乙部按實際住址門牌審核，中小學插班另查學校空缺。`,
            locale,
          )}
        </p>
      </aside>

      <section className={`mt-7 ${card}`} aria-labelledby="net-next">
        <h2 id="net-next" className="text-lg font-semibold">{L("查學校及排乙部志願", locale)}</h2>
        <p className={`mt-2 text-sm leading-relaxed ${muted}`}>{L("乙部是統一派位按住址校網填報的部分。先用名單和攻略挑選學校，再用工具練習排志願。正式可填的學校及編號以當屆教育局統一派位選校名冊為準。", locale)}</p>
        {estate.nets.map(net => (
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium" key={net}>
            <li><Link className={prominent} href={localeHref(`/lists/primary-net-${net}`, locale)}>{L("比較測考與升中關係", locale)}</Link></li>
            <li><Link className={prominent} href={localeHref(`/blog/${primaryNetArticles[net]}`, locale)}>{L(`${net}校網攻略`, locale)}</Link></li>
            <li><Link className={prominent} href={localeHref(`/tools/p1-school-net#net-${net}`, locale)}>{L(`${net}校網官津小學名單`, locale)}</Link></li>
          </ul>
        ))}
        <Link className={`mt-3 inline-block text-sm font-medium ${prominent}`} href={localeHref("/tools/p1-simulator", locale)}>{L("打開乙部填表工具", locale)}</Link>
      </section>

      <section id="address-lookup" className="mt-8 scroll-mt-24" aria-labelledby="address-heading">
        <h2 id="address-heading" className="text-xl font-semibold">{L("核對期數、樓座和門牌", locale)}</h2>
        <p className={`mt-2 leading-relaxed ${muted}`}>{addressText(estate.gap, locale)}</p>
        <EstateAddressTable
          labels={{
            phase: L("期數／分區", locale), building: L("樓座", locale),
            address: L("街道及門牌", locale), net: L("校網", locale),
            search: L("篩選地址", locale), sample: L("輸入期數、樓座、街道或門牌", locale),
            unmatched: L("未找到相符記錄。可減少搜尋字，或用下方政府地圖查完整地址。", locale),
            unverified: L("待確認", locale),
          }}
          rows={estate.addresses.map(({ phase, building, street, numbers, net }) => ({
            phase: addressText(phase || "期數未核實", locale),
            building: addressText(building, locale),
            street: addressText(street, locale), numbers,
            address: numbers ? `${addressText(street, locale)} ${numbers}${L("號", locale)}` : [addressText(street, locale), L("門牌待核", locale)].filter(Boolean).join(" · "),
            net,
          }))}
        />
      </section>

      <EstateEvidence estate={estate} locale={locale}/>
      <section className={`mt-8 ${card}`} aria-labelledby="estate-sources">
        <h2 id="estate-sources" className="text-lg font-semibold">{L("未列地址怎麼查", locale)}</h2>
        <p className="mt-2 text-sm leading-relaxed">{L("本頁把政府地址查詢服務的樓座和門牌，與教育局公開的小一校網界線逐項比對。地址找不到或有出入，可用孩子的實際居住地址，在地理資訊地圖的「教育 → 小學」選2027年度小一校網圖層，或致電教育局學位分配組 2832 7700 核實。", locale)}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {[
            { label: "教育局小一學校網", url: officialSchoolNets },
            ...estate.nets.map(net => ({
              label: `教育局2027年度${net}網小學名冊`,
              url: `https://www.edb.gov.hk/attachment/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/school-lists/Net${net}.pdf`,
            })),
            { label: "政府地圖查地址", url: officialSchoolNetMap },
            { label: "教育局查住址校網指南", url: "https://www.edb.gov.hk/attachment/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/school-lists/ParentGuide8_TC.pdf" },
            { label: "教育局校網界線資料", url: officialBoundaryData },
            { label: "政府地址資料", url: officialAddressData },
            ...estate.sources,
          ].map(({ label, url }) => <li key={url}><a className={prominent} href={url}>{addressText(label, locale)}</a></li>)}
        </ul>
      </section>
    </main>
    <SiteFooter locale={locale} />
    </>
  );
}

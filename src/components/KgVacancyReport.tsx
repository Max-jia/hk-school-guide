import locations from "@/content/kg-vacancy-locations.json";
import data from "@/content/kg-closures-vacancies.json";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import {
  breadcrumbJsonLd,
  datasetJsonLd,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";
import ParentFaq from "@/components/ParentFaq";
import KgVacancyTable, {
  type KgDistrictRow,
  type KgSchoolRow,
} from "@/components/KgVacancyTable";

export const kgVacancyIntro = {
  title: "香港幼稚園停辦與18區學位空缺地圖｜708筆K1至K3紀錄",
  intro:
    "教育局2026年11月3日空缺表有708筆紀錄。550筆K1標Y，當中475個校址另列全日班，仍要向校方確認全日位。按地區、校舍編號及班制查K1至K3，另看2027/28補報時間。",
};

const path = "/lists/kg-closures-vacancies";
const title = "font-serif text-2xl font-bold leading-snug";
const link = "underline underline-offset-4 decoration-[var(--p-purple)]";
const n = (v: number) => v.toLocaleString("en-US");

export default function KgVacancyReport({ locale }: { locale: Locale }) {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const go = (href: string, label: string) => (
    <a
      className={link}
      href={href.startsWith("/") ? localeHref(href, locale) : href}
    >
      {t(label)}
    </a>
  );

  const assetBase = "/data/kg-closures-vacancies-" + locale;
  const maxAcc = Math.max(...data.yearly.map((y) => y.accommodation));

  const districts: KgDistrictRow[] = data.districts.map((d) => ({
    slug: d.slug,
    zh: d.zh,
    zhLabel: t(d.zh),
    en: d.en,
    closures: d.closures,
    enrolment2025: d.enrolment2025,
    vacancy2026_27: d.vacancy2026_27,
  }));

  const comparison = districts.filter((d) => d.slug === "wan-chai" || d.slug === "kowloon-city");
  const sessions: Record<string, string> = locations.sessions;
  const addresses: Record<string, string> = locations.duplicateSites;
  const variants: Record<string, string> = locations.nameVariants;
  const schools: KgSchoolRow[] = data.schools.map((s) => ({
    scrn: s.scrn,
    sessions: sessions[s.scrn],
    site: t(addresses[s.scrn] || ""),
    otherName: t(variants[s.scrn] || ""),
    districtSlug: s.districtSlug,
    districtLabel: t(s.districtZh),
    nameTc: s.nameTc,
    nameLabel: t(s.nameTc),
    nameEn: s.nameEn,
    k1: s.k1,
    k2: s.k2,
    k3: s.k3,
    asAt: s.asAt,
    profileSlug: s.profileSlug,
  }));

  const shared = schools.filter(s => addresses[s.scrn]).sort((a, b) => a.scrn.localeCompare(b.scrn));
  const y = schools.filter(s => s.k1 === "Y");
  const day = y.filter(s => s.sessions.includes("全日"));
  const v24 = data.vacancySnapshots["2024_25"];
  const v25 = data.vacancySnapshots["2025_26"];
  const v26 = data.vacancySnapshots["2026_27"];
  const schoolCount = new Set(schools.map(s => s.scrn.split("-")[0])).size;
  const y2019 = data.yearly.find((y) => y.year === 2019)!;
  const y2025 = data.yearly.find((y) => y.year === 2025)!;
  const totalClosures = districts.reduce((sum, d) => sum + d.closures.fiveYearTotal, 0);

  return (
    <div className="space-y-9">
      <nav className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
        <a
          className="rounded-lg bg-[#503683] px-4 py-3 font-semibold text-white"
          href="#schools"
        >
          {t("查708筆空缺紀錄")} ↓
        </a>
        <a className={link} href="#whole-day">{t("只找全日班")}</a>
        <a className={link} href="#same-name">{t("7組同名校舍")}</a>
        <a className={link} href="#districts">
          {t("18區對照")}
        </a>
        <a className={link} href="#trend">
          {t("十年走勢")}
        </a>
        <a className={link} href="#method">
          {t("核對方法")}
        </a>
        <a className={link} href={`/data/kg-closures-vacancies-districts-${locale}.csv`} download>
          {t("18區匯總 CSV")}
        </a>
        <a className={link} href={`/data/kg-closures-vacancies-schools-${locale}.csv`} download>
          {t("708筆明細 CSV")}
        </a>
        <a className={link} href={assetBase + ".pdf"}>
          {t("一頁報告 PDF")}
        </a>
        <a className={link} href={assetBase + ".png"}>
          {t("分享圖")}
        </a>
        <a className={link} href={assetBase + "-press.md"} download>
          {t("媒體資料（Markdown）")}
        </a>
      </nav>

      <aside
        aria-label={t("研究核心結論")}
        className="rounded-xl border-l-4 border-[var(--p-purple)] bg-purple-50/60 p-4 text-sm leading-relaxed text-[var(--p-fg)]"
      >
        <p className="m-0">
          <strong>{t("這張表能查到哪一屆的學位？")}</strong>
          {t(
            `教育局 2026 年 11 月 3 日的空缺表有 ${v26.totalSchools} 筆校舍紀錄，對應 ${schoolCount} 個學校編號。K1 有空缺的佔 ${v26.k1YPct}%（${v26.k1Y} 筆），另有 ${v26.k1P} 筆正處理候補、${v26.k1N} 筆沒有空缺。表內沒有各校剩餘學額數目。`,
          )}
        </p>
        <p className="mb-0 mt-2">
          {t("想在2026/27學年插班，可按校舍查表，再致電核對今天的班別。想在2027年9月入學，教育局會在2027年1月底公布新學年的空缺，現在可先問學校是否接受補報。")}{" "}
          {go("/blog/kg-interview-results-waitlist-registration#transfer", "候補獲錄後怎樣轉校")}
        </p>
      </aside>

      <section id="whole-day" className="scroll-mt-24 space-y-3">
        <h2 className={title}>{t("K1有空缺，還剩多少個全日位？")}</h2>
        <p>{t("這張表查不到全日位數目。教育局2026年11月3日的空缺表按校址和年級標示狀態。K1寫Y，只表示當日幼兒班有空缺，沒有分上午、下午或全日。")}</p>
        <p>{t(`港學薈用完整校舍編號對照教育局同月《學校位置及資料》。${y.length}筆K1列Y的紀錄中，${day.length}個校址的授課時間包括全日，餘下${y.length - day.length}個只列半日。班制按整個校址登記，未細分年級。`)}</p>
        <p>{t("例如元朗遵道幼稚園，597384-0001的K1列Y，校址表只列上午及下午。美孚地利亞的216208-0002也列Y，校址表有全日班。若家中沒有人能在中午接放學，我會先打給地利亞，問「想插班讀這學年的K1，這個校址有全日班嗎？現在空出的是哪一班？哪個月可以入學？」")}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {go("#schools", "到空缺狀態選「K1列Y＋校址列全日」")}
          {go(data.meta.sources.vacancy_2026_27.url, "教育局空缺表（CSV）")}
          {go(locations.source, "教育局11月校址及班制存檔（ZIP）")}
        </div>
      </section>
      <section id="same-name" className="scroll-mt-24 space-y-3">
        <h2 className={title}>{t("兩行校名一樣，要看哪一行？")}</h2>
        <p>{t("先對校址，再看完整編號（SCRN）。前六位相同，後四位也要對上。2026年11月3日的708筆紀錄中，7個學校編號各有兩行，其中4組的K1狀態不同。")}</p>
        <p>{t("例如地利亞英文小學暨幼稚園，美孚百老匯街84至86號的K1列N，美孚新邨第8期138號舖則列Y。兩邊相隔多遠、在哪裏接放學，都要按實際上課地址安排。")}</p>
        <details className="rounded-xl border border-stone-300 p-3">
          <summary className="cursor-pointer font-semibold">{t("查7組校名、14個編號及K1狀態")}</summary>
          <table className="mt-3 w-full text-left text-sm leading-6">
            <caption className="text-left text-xs">{t("2026/27學年，2026年11月3日。Y有空缺，N沒有空缺。")}</caption>
            <thead><tr><th scope="col">{t("校名及校址")}</th><th scope="col">SCRN</th><th scope="col">K1</th></tr></thead>
            <tbody>{shared.map(row => (
              <tr key={row.scrn} className="border-t border-stone-200 align-top">
                <th scope="row" className="py-2 pr-2">{row.nameLabel}<span className="block break-words font-normal">{row.site}</span></th>
                <td className="whitespace-nowrap py-2 pr-2 text-xs tabular-nums">{row.scrn}</td>
                <td className="py-2">{row.k1}</td>
              </tr>
            ))}</tbody>
          </table>
          <p className="mt-3 text-sm">{t("智樂幼稚園532550-0002的K1在11月3日列N。9月1日的校址表把這個編號列在大南街221號地下，10月及11月的校址表未再列出。現時在哪裏上課、有甚麼班別，請向校方確認。")} {go(locations.historicalSite.source, "教育局9月校址表（ZIP）")} {go("https://applications.edb.gov.hk/schoolsearch/schoolfee/532550.pdf", "智樂收費證明書")}</p>
        </details>
      </section>
      <section className="rounded-2xl border border-stone-300 px-4 py-5 sm:p-6">
        <h2 className={title}>{t("全港幼稚園規模與空缺現況")}</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 tabular-nums">
          <div className="rounded-xl bg-[#143f39] p-4 text-white">
            <span className="text-xs opacity-90">{t("2019→2025 日校淨減")}</span>
            <b className="mt-1 block text-2xl">
              {n(y2019.schoolsTotal - y2025.schoolsTotal)} {t("所")}
            </b>
            <span className="text-xs opacity-90">
              {n(y2019.schoolsTotal)} → {n(y2025.schoolsTotal)} {t("所")}
            </span>
          </div>
          <div className="rounded-xl border border-stone-300 p-4">
            <span className="text-xs text-[var(--p-secondary)]">
              {t("2020/21–2024/25 停辦")}
            </span>
            <b className="mt-1 block text-2xl">
              {totalClosures} {t("所")}
            </b>
            <span className="text-xs text-[var(--p-secondary)]">
              {t("含合併及搬遷")}
            </span>
          </div>
          <div className="rounded-xl border border-stone-300 p-4">
            <span className="text-xs text-[var(--p-secondary)]">
              {t("2025 年學額未用")}
            </span>
            <b className="mt-1 block text-2xl">{y2025.unusedPct}%</b>
            <span className="text-xs text-[var(--p-secondary)]">
              {n(y2025.unused)} / {n(y2025.accommodation)}
            </span>
          </div>
          <div className="rounded-xl border border-stone-300 p-4">
            <span className="text-xs text-[var(--p-secondary)]">
              {t("2026/27 K1 有空缺")}
            </span>
            <b className="mt-1 block text-2xl">{v26.k1YPct}%</b>
            <span className="text-xs text-[var(--p-secondary)]">
              {v26.k1Y} / {v26.totalSchools} {t("筆校舍紀錄")}
            </span>
          </div>
        </div>
        <p className="mt-4">
          {t(
            `2024/25 學年的空缺表有 ${v24.k1YPct}% 的紀錄列出 K1 空缺（${v24.k1Y}/${v24.totalSchools}），2025/26 為 ${v25.k1YPct}%（${v25.k1Y}/${v25.totalSchools}）。每份表只反映截數當天的狀態。2026/27 有 7 個學校編號各列兩個校舍編號，查詢時要對照完整編號和校址。`,
          )}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className={title}>{t("哪幾區較多校舍報有 K1 空缺？")}</h2>
        <p>
          {t(
            "把五年停辦分佈和最新K1空缺率並排來看，2020/21至2024/25停辦最多的是東區（15所）、沙田區（13所）和九龍城區（11所）。而2026/27開學後，按校舍紀錄統計，K1有空缺比例最高是葵青區（90.6%，48/53）和觀塘區（88.4%，61/69）。",
          )}
        </p>
        <h3 id="wan-chai-kowloon-city" className="scroll-mt-24 font-bold">{t("灣仔和九龍城，哪區較多校舍有K1空缺？")}</h3>
        <p>{t("教育局2026年11月3日的2026/27學年空缺表中，九龍城區有29筆K1紀錄列Y（29/44，65.9%），灣仔區有8筆（8/14，57.1%）。九龍城多21筆，比例高8.8個百分點。表中沒有餘額人數，不能解作多21個學位。")}</p>
        <table className="w-full text-center text-sm tabular-nums">
          <caption className="pb-2 text-left">{t("2026/27學年K1空缺狀態，按校舍紀錄計（2026年11月3日）")}</caption>
          <thead className="bg-stone-100">
            <tr>{["地區", "共計", "有位 Y", "候補中 P", "無位 N"].map((s) => <th key={s} scope="col" className="px-1 py-2">{t(s)}</th>)}</tr>
          </thead>
          <tbody>
            {comparison.map(({ slug, zhLabel, vacancy2026_27: row }) => (
              <tr key={slug} className="border-b border-stone-200">
                <th scope="row" className="py-2">{zhLabel}</th>
                <td>{row.total}</td><td>{row.k1Y}</td><td>{row.k1P}</td><td>{row.k1N}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>{t("只找全日班，可先致電兩張表都符合條件的校址。灣仔8筆K1列Y的紀錄中，4個校址列有全日班。九龍城29筆中有23個。P表示學校正處理候補，可問校方是否接受新申請。只查孩子要讀的年級。迦南幼稚園（九龍塘）和迦南幼稚園（窩打老道）的K1當日都列P，K2卻分別列Y和N。")}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {go(data.meta.sources.vacancy_2026_27.url, "教育局空缺原表（CSV）")}
          {go("/blog/k1-late-application-2027-28#status-p", "標P還能申請嗎？何時再查新學年？")}
          {go("/tools/kg-subsidy-calculator", "試算幼稚園學費減免")}
          {go("/blog/kg-waitlist-transfer-guide", "沒有 offer、轉校與停辦後備指南")}
          {go("/schools/kindergarten/directory", "瀏覽全港幼稚園名錄")}
        </div>
      </section>

      <section className="space-y-4 scroll-mt-20" id="trend">
        <h2 className={title}>{t("2015–2025 年全港幼稚園日校、學額與在讀人數")}</h2>
        <p className="text-sm text-[var(--p-secondary)]">
          {t(
            "資料取自教育局《2025/26學年學生人數統計》表1.1及表2.1(A)。2020年數字反映10月中情況，其餘年份反映9月中情況；學額數字不涵蓋空置課室及空置幼兒中心部分。",
          )}
        </p>
        <div className="space-y-2 rounded-2xl border border-stone-300 p-4 text-sm tabular-nums">
          <div className="flex flex-wrap gap-4 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-stone-300" />
              {t("核准學額（條長）")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-[#117364]" />
              {t("實際在讀人數")}
            </span>
          </div>
          {data.yearly.map((row) => (
            <div
              key={row.year}
              className="grid items-center gap-2 border-t border-stone-200 pt-2 sm:grid-cols-[90px_1fr_175px]"
            >
              <div>
                <strong>{row.year}</strong>
                <span className="ml-2 text-xs text-[var(--p-secondary)]">
                  {n(row.schoolsTotal)} {t("所")}
                </span>
              </div>
              <div
                className="relative h-3.5 rounded bg-stone-200"
                style={{ width: `${(100 * row.accommodation) / maxAcc}%` }}
              >
                <div
                  className="h-full rounded bg-[#117364]"
                  style={{ width: `${(100 * row.enrolment) / row.accommodation}%` }}
                />
              </div>
              <div className="text-xs sm:text-right">
                {n(row.enrolment)} / {n(row.accommodation)}（{t("未用")} {row.unusedPct}%）
              </div>
            </div>
          ))}
        </div>
      </section>

      <KgVacancyTable
        districts={districts}
        initialSchools={schools.slice(0, 24)}
        totalSchools={schools.length}
        schoolsDataUrl={`/directory-data/kg-vacancy-schools-${locale}.json?v=20261109-2`}
        locale={locale}
      />

      <section className="space-y-3 scroll-mt-20" id="method">
        <h2 className={title}>{t("統計口徑與官方出處")}</h2>
        <p className="text-sm">{t("11月9日校址表的學校編號取前十位，與11月3日空缺表去掉連字號的SCRN配對，同址不同時段只計一次。708筆中707筆配對成功。智樂的532550-0002只補上9月的地址，沒有用舊班制填補11月的空白。158720-0001及158259-0001在兩表的校名寫法不同，搜尋結果同時列出兩個名稱。查現時校址及班制，請再向校方確認。")}</p>
        <ul className="list-disc space-y-2 pl-5 text-sm">
          {data.meta.notes.map((note, idx) => (
            <li key={idx}>{t(note)}</li>
          ))}
          <li>
            {t(
              "2026年10月15日政府新聞公報指，2026/27學年網上《幼稚園及幼稚園暨幼兒中心概覽》涵蓋約930所幼稚園。該數字為概覽發布時收錄校數，與每年9月中《學生人數統計》（2025年958所）屬不同口徑，未作簡單相減推算。",
            )}
          </li>
          <li>
            {t(
              "2027/28學年K1至K3空缺名單將於2027年1月底公布。現有名單只反映2026/27學年截數日的情況，不能推算下一屆有多少學位。",
            )}
          </li>
        </ul>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm pt-2">
          {go(data.meta.sources.enrol_2025.url, "教育局《2025/26學生人數統計》PDF")}
          {go(data.meta.sources.lcq20_annex1.url, "立法會2024年12月二十題附件一")}
          {go(data.meta.sources.edb089_fc_2026.url, "立法會財委會EDB089答覆（第310–311頁）")}
          {go(data.meta.sources.vacancy_2024_25.url, "教育局2024/25空缺CSV")}
          {go(data.meta.sources.vacancy_2025_26.url, "教育局2025/26空缺CSV")}
          {go(data.meta.sources.vacancy_2026_27.url, "教育局2026/27 K1-K3空缺CSV")}
          {go("https://data.gov.hk/tc-data/dataset/hk-edb-freekg-k1-k3-vacancy-information/resource/6f9f12a5-76cc-44b5-9bf1-722b2bf323bd", "政府空缺代碼說明")}
          {go("https://www.edb.gov.hk/attachment/tc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/202728%20K1%20Admission%20Arrangements/EDBCM80_2026_TC.pdf#page=5", "教育局通函第19段")}
          {go(locations.source, "2026年11月9日校址及授課時間原表（ZIP）")}
          {go("https://www.edb.gov.hk/tc/edu-system/preprimary-kindergarten/kindergarten-k1-admission-arrangements/2728_admission_arrangements.html", "2027/28收生安排")}
          {go(data.meta.sources.kgp_2026_press.url, "2026/27概覽新聞公報")}
        </div>
        <p className="text-sm text-[var(--p-secondary)]">
          {t("港學薈整理　2026年12月31日覆核空缺原表")}
        </p>
      </section>

      <ParentFaq
        locale={locale}
        path={path}
        items={[
          {
            question: "2026年11月灣仔和九龍城的K1空缺情況有甚麼差別？",
            answer: "教育局2026年11月3日的2026/27學年空缺表中，灣仔區14筆K1紀錄有8筆列Y（57.1%），九龍城區44筆有29筆列Y（65.9%）。兩區相差21筆校舍紀錄，表內沒有列明學位數量或班別。",
          },
          {
            question: "計劃幼稚園的K1有空缺，能看出還剩幾個全日學位嗎？",
            answer: "不能。2026年11月3日的550筆K1有空缺紀錄中，475個校址在同月校址表列有全日班。這只是可以優先查詢的校址數目。是否開辦K1全日班、還有幾個位及可入學月份，要向校方確認。",
          },
          {
            question: "空缺表上有兩行相同校名，應該看哪一行？",
            answer: "先看完整註冊編號，再向校方確認對應的校址、年級及班別。以2026年11月3日的智樂幼稚園為例，532550-0001 的 K1 列 Y，532550-0002 則列 N。只看前六位會把兩行混在一起。",
          },
          {
            question: "看到幼稚園還有 K1 空缺，是不是代表教學或管理較差？",
            answer:
              "空缺表只記錄當日能否補位。2026 年 11 月 3 日，708 筆紀錄有 550 筆列出 K1 空缺，表內沒有教學評分。家長可另查質素評核報告、師生比例和實際班制。",
          },
          {
            question: "報讀前怎樣評估一所幼稚園有沒有停辦風險？",
            answer:
              "先查校方有沒有公布合併、停開班別或改址，再問清楚新學年的開班安排及在讀生升班方案。教育局空缺表只列狀態，不能據此判斷空置人數或預測停辦。",
          },
          {
            question: "心儀的幼稚園在名單上寫「P」，或者完全沒出現在空缺名單怎麼辦？",
            answer:
              "P 代表校方正處理候補申請。已排候補，可問是否需要再次確認意願。從未報名，先問還收不收新申請。名單中找不到校舍，可能未經教育局公布，請直接問校方。",
          },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            jsonLdGraph(locale, [
              webPageJsonLd({
                path,
                title: kgVacancyIntro.title,
                description: kgVacancyIntro.intro,
                locale,
                type: "CollectionPage",
                mainEntity: {
                  "@id": `${SITE_URL}${localeHref(path, locale)}#dataset`,
                },
              }),
              breadcrumbJsonLd(
                path,
                [
                  { name: "選校名單", path: "/lists" },
                  { name: "幼稚園停辦與18區學位空缺", path },
                ],
                locale,
              ),
              datasetJsonLd({
                path,
                name: kgVacancyIntro.title,
                description: kgVacancyIntro.intro,
                locale,
                dateModified: "2027-01-01",
                temporalCoverage: "2015/2027",
                variableMeasured: [
                  "708筆校舍K1至K3空缺狀態",
                  "18區停辦及新開幼稚園數目",
                  "全港幼稚園在讀人數與學額十年變化",
                ],
                distributions: [
                  {
                    name: "18區幼稚園空缺與停辦統計匯總表 (CSV)",
                    contentUrl: `/data/kg-closures-vacancies-districts-${locale}.csv`,
                    encodingFormat: "text/csv",
                  },
                  {
                    name: "708筆校舍空缺明細表 (CSV)",
                    contentUrl: `/data/kg-closures-vacancies-schools-${locale}.csv`,
                    encodingFormat: "text/csv",
                  },
                  {
                    name: "一頁數據圖表摘要 (PDF)",
                    contentUrl: `${assetBase}.pdf`,
                    encodingFormat: "application/pdf",
                  },
                  {
                    name: "分享資訊圖 (PNG)",
                    contentUrl: `${assetBase}.png`,
                    encodingFormat: "image/png",
                  },
                  {
                    name: "數據摘要與引用口徑說明 (Markdown)",
                    contentUrl: `${assetBase}-press.md`,
                    encodingFormat: "text/markdown",
                  },
                ],
              }),
            ]),
          ),
        }}
      />
    </div>
  );
}

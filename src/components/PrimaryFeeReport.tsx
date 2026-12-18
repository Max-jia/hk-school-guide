import data from "@/content/primary-fee-history.json";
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
import PrimaryFeeTable from "@/components/PrimaryFeeTable";

export const feeIntro = {
  title: "香港直資及私立小學學費變化｜93校逐年查",
  intro:
    "2026/27入讀小一，21所直資小學有12所加費、9所不變。查全港93所直資及私立小學近五年學費，按校名看每年多付多少、升幅及收費原件。",
};
const path = "/lists/primary-fee-changes";
const link = "underline underline-offset-4 decoration-[var(--p-purple)]";
const title = "mb-3 font-serif text-2xl font-bold leading-snug";
const n = (v: number) => v.toLocaleString("en-US");
export default function PrimaryFeeReport({ locale }: { locale: Locale }) {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const assets = "/data/primary-fee-changes-" + locale;
  const rows = data.rows.map((r) => ({
    ...r,
    kind: t(r.kind),
    name: t(r.name),
    unit: t(r.unit),
    note: t(r.note),
    search: [
      r.search,
      r.name,
      r.unit,
      L(r.name + r.unit, "sc"),
      L(r.search, "sc"),
    ].join(" "),
  }));
  const checked = data.rows.filter((r) => r.changes[3] && !r.changes[3].reference);
  const privateFees = checked.filter((r) => r.kind === "私立");
  const increases = privateFees.filter((r) => r.changes[3]!.delta > 0).length;
  const estimates = data.rows.filter((r) => r.changes[3]?.reference).length;
  const unavailable = data.rows.length - checked.length - estimates;
  const trend = data.rows.filter((r) => r.span);
  const privateTrend = trend.filter((r) => r.kind === "私立").length;
  const compare = ["115207", "510777", "540234", "543560", "553190"].map((id) =>
    rows.find((r) => r.id === id)!,
  );
  return (
    <div className="space-y-9">
      <nav className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
        <a
          className="rounded-lg bg-[#503683] px-4 py-3 font-semibold text-white"
          href="#fees"
        >
          {t("按校名查學費")} ↓
        </a>
        <a className={link} href="#trend">
          {t("五年走勢")}
        </a>
        <a className={link} href="#budget">
          {t("六年預算")}
        </a>
        <a className={link} href="#method">
          {t("核對方法")}
        </a>
        <a className={link} href={assets + ".csv"} download>
          {t("五年明細 CSV")}
        </a>
        <a className={link} href={assets + ".pdf"}>
          {t("一頁摘要 PDF")}
        </a>
        <a className={link} href={assets + ".png"}>
          {t("分享圖")}
        </a>
        <a className={link} href={assets + "-press.md"} download>
          {t("媒體資料")}（Markdown）
        </a>
      </nav>
      <aside
        aria-label={t("研究核心結論")}
        className="rounded-xl border-l-4 border-[var(--p-purple)] bg-purple-50/60 p-4 text-sm leading-relaxed text-[var(--p-fg)]"
      >
        <p className="m-0">
          <strong>{t("研究核心結論（2026 年 12 月 16 日收費證明核對）：")}</strong>
          {t(
            `覆蓋全港 ${data.rows.length} 所直資及私立小學（2025/26 與 2026/27 共 ${checked.length} 項可核對）；直資五年小一學費中位數連續兩年維持 28,600 元（共 21 項），已核對私立小學中有 ${increases} 項在 2026/27 上調學費，預算須按高小分級收費與校部課程分開計算。`,
          )}
        </p>
      </aside>
      <section>
        <h2 className={title}>{t("加幅接近，每年要多留多少錢？")}</h2>
        <p>
          {t(
            "陸慶濤和男拔附小的升幅都在4%左右，兩個家庭要多付的學費卻相差1,880元。如果你在兩所學校之間拿不定主意，先看今年的全年金額，再看多付的錢會不會擠到校車和課後託管的預算。",
          )}
        </p>
        <div className="mt-4 rounded-2xl border border-stone-300 p-3 sm:p-5">
          <div className="mb-2 flex flex-wrap justify-between gap-1 text-sm">
            <strong>{t("小一本地生全年學費 · 港元")}</strong>
            <span>2025/26 → 2026/27</span>
          </div>
          {compare.map((r, i) => {
            const c = r.changes[3]!,
              a = Number(r.cells[3][0]),
              b = Number(r.cells[4][0]);
            return (
              <div
                key={r.id}
                className="grid gap-2 border-t border-stone-200 py-3 md:grid-cols-[1.15fr_1fr] md:items-center"
              >
                <div>
                  <span className="font-semibold">{r.name}</span>
                  <span className="block text-sm tabular-nums">
                    {n(a)} → {n(b)}
                  </span>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <div className="h-2 flex-1 rounded bg-stone-200">
                    <div
                      className="h-full rounded"
                      style={{
                        width:
                          (100 * c.delta) /
                            Math.max(
                              ...compare.map((x) => x.changes[3]!.delta),
                            ) +
                          "%",
                        background: i < 2 ? "#6746ae" : "#19766e",
                      }}
                    />
                  </div>
                  <strong className="text-right">+{n(c.delta)}</strong>
                  <span className="w-16 text-right text-sm">
                    +{c.pct.toFixed(2)}%
                  </span>
                </div>
              </div>
            );
          })}
          <p className="text-sm">
            {t(
              "橫條表示一年多付的金額。這五所學校用來比較預算，並非升幅排名。",
            )}
          </p>
        </div>
        <p className="mt-4">
          {t(
            `21所直資小學當中，12所加費、9所不變。把全部21所一起算，加幅中位數是3.68%。72所私立小學中，蘇浙和崇真各分兩個校部，共74項。能核對兩年學費的${privateFees.length}項中，${increases}項加費、${privateFees.length - increases}項持平。其餘${estimates + unavailable}項未能確認，不能據此推算全港私校的加幅。`,
          )}
        </p>
      </section>
      <section id="trend" className="scroll-mt-24 space-y-3">
        <h2 className={title}>{t("同一批學校，五屆小一學費怎樣變？")}</h2>
        <p>
          {t(
            `95項中，${trend.length}項連續五年都有數字，包括全部21所直資和${privateTrend}項私立收費。下表只比較這批學校，每年各取中位數。部分年份依據《概覽》，只作趨勢參考。`,
          )}
        </p>
        <table className="w-full text-right tabular-nums">
          <thead>
            <tr className="border-b border-stone-300">
              <th className="text-left py-2">{t("學年")}</th>
              <th>{t("直資 · 21項")}</th>
              <th>{t(`私立 · ${privateTrend}項`)}</th>
            </tr>
          </thead>
          <tbody>
            {["2022/23", "2023/24", "2024/25", "2025/26", "2026/27"].map(
              (year, j) => (
                <tr key={year} className="border-b border-stone-200">
                  <th className="text-left font-normal py-2">{year}</th>
                  {["直資", "私立"].map((kind) => {
                    const values = trend
                      .filter((r) => r.kind === kind)
                      .map((r) => Number(r.cells[j][0]))
                      .sort((a, b) => a - b);
                    const mid = Math.floor(values.length / 2);
                    return (
                      <td key={kind}>
                        {n((values[mid] + values[values.length - 1 - mid]) / 2)}{" "}
                        {t("元")}
                      </td>
                    );
                  })}
                </tr>
              ),
            )}
          </tbody>
        </table>
        <p>
          {t(
            "直資小一學費的中位數連續兩年都是28,600元，為甚麼仍有12所加費？把21所按學費由低到高排列，兩年第11位都是真道書院，收費不變。即使排在前後的學校調高學費，中間那個數字也可以不動。",
          )}
        </p>
      </section>
      <p className="mt-3">
        {t(
          "以培僑書院為例，教育局年度表列小一學費由2024/25的28,400元，加至2025/26的30,000元，今年再加至31,260元。兩次分別加了1,600元和1,260元。如果只看今年《概覽》仍列的30,000元，就會少預留1,260元。",
        )}
      </p>
      <section
        id="method"
        className="scroll-mt-24 rounded-2xl border border-stone-300 p-4 sm:p-6"
      >
        <h2 className={title}>{t("哪幾種數字可以直接比較？")}</h2>
        <dl className="grid gap-2 sm:grid-cols-[6rem_1fr]">
          <dt className="font-semibold">{t("已核對")}</dt>
          <dd>
            {t(
              `2025/26與2026/27有${checked.length}項可核對。直資按教育局年度表和證書，私立按同一校部的收費證明書或校方文件。聖嘉勒等6所私校沿用較早生效的證書，兩屆《概覽》都列出相同金額。培正和九龍塘宣道的上年校方網頁未另列學年，採用學年內的存檔，並與同年《概覽》交叉核對。`,
            )}
          </dd>
          <dt className="font-semibold">{t("僅供參考")}</dt>
          <dd>
            {t(
              `${estimates}項有《概覽》或校方報價，但未能確認適用學年或最終金額。差額只供預算參考，不計入已核對的加費數字。`,
            )}
          </dd>
          <dt className="font-semibold">{t("不計算")}</dt>
          <dd>
            {t(
              `${unavailable}項缺少同年級收費、未能確定學年或只找到待批金額。破折號代表沒有可比數字，0元才表示兩年相同。`,
            )}
          </dd>
        </dl>
        <p className="mt-3 text-sm">
          {t(
            "證書沒換，能算凍費嗎？示昕、九龍塘方方樂趣、香港威雅和漢鼎的證書，與2025年5月的存檔相同。博睿的也與2026年4月存檔相同。這只能確認兩次查到的是同一份文件。要知道新學年有沒有加費，還要看註明學年和年級的繳費通知。",
          )}
        </p>
        <p className="mt-3 text-sm">
          {t(
            "看招生簡章時，先找金額旁邊的學年。聖類斯的2026/27小一簡章列55,000元，寫明是2025/26的學費。本屆收費證明書列57,000元，每期多200元，全年多2,000元。",
          )}{" "}
          <a className={link} href={data.rows.find((r) => r.id === "591904")!.cells[3][2] as string}>
            {t("招生簡章")}
          </a>{" · "}
          <a className={link} href="https://applications.edb.gov.hk/schoolsearch/schoolfee/591904.pdf">
            {t("本屆證書")}
          </a>
        </p>
        <p className="mt-3 text-sm">
          {t(
            "例如男拔附小，2025年《概覽》列55,000元。校方翌年通告列明上年收費為58,190元。今年收60,630元，按通告計升4.19%。沿用55,000元會算成10.24%。",
          )}{" "}
          <a className={link} href="https://www.dbspd.edu.hk/node/416">
            {t("看校方通告")}
          </a>
        </p>
      </section>
      <PrimaryFeeTable rows={rows} profiles={data.profiles} locale={locale} />
      <section id="budget" className="scroll-mt-24 space-y-3">
        <h2 className={title}>{t("做六年預算，先分清兩種加費")}</h2>
        <p>
          {t(
            "同一年級隔年加費，和孩子升級後要交更多，是兩筆不同的開支。弘立書院一年級由2022/23的211,610元，逐年增至221,130元、231,080元、240,320元，2026/27為251,130元。五屆新生相隔四年，全年學費差39,520元，累計升18.68%。這筆差額不能當作同一名學生四年來多交的總額。",
          )}
        </p>
        <p>
          {t(
            "另一種情況在優才較容易看清。按2026/27收費，一、二年級各35,310元，三、四年級各37,510元，五、六年級各39,600元。即使日後不調整收費，六年也要224,840元。把小一乘六，只預留211,860元，會少算12,980元。",
          )}{" "}
          <a
            className={link}
            href="https://applications.edb.gov.hk/schoolsearch/schoolfee/543292.pdf"
          >
            {t("優才分級收費證明書")}
          </a>
        </p>
        <p>
          {t(
            "拿到錄取信後，先把六個年級的現價逐年填入預算。再問校方，留位費能否抵學費、建校費要交幾次、校車有沒有到家附近。兄弟姊妹同時在讀的年份，最好另算一遍開學前要準備的現金。",
          )}
        </p>
        <a
          className={link}
          href={localeHref(
            "/blog/hong-kong-primary-school-fees-2026-27",
            locale,
          )}
        >
          {t("查各年級學費、六年預算與升中路向")} →
        </a>
      </section>
      <section className="space-y-3 text-sm">
        <h2 className={title}>{t("名單與收費原件")}</h2>
        <p>
          {t(
            "核對日期為2026年12月16日。按教育局學校名冊的「直接資助計劃小學」及「私立小學」分類，用學校編號首六位去重。另列為國際學校或英基小學的學校不在本表。私立小學中有學校開辦國際課程，按名冊分類保留。",
          )}
        </p>
        <p>
          {t(
            "只比較同校、同校部、同課程的小一或一年級全年學費。證書如按學生身分分列收費，取本地生一欄。按年升跌＝（本年學費－上年學費）÷上年學費。百分比保留兩位小數。不含債券、建校費、校車、膳食或個別家庭減免。學校若只列現行價而未註明學年，展開校名可查金額。",
          )}
        </p>
        <p>
          {t(
            "「舊證」和「校方存檔」連到互聯網檔案館保存的教育局原件或學校網頁。學年按收費適用期判斷。例如百卉九江書院的證書在2025年5月已可查閱，列明新收費由同年8月生效，故計入2025/26。存檔日期不等於生效日。",
          )}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          <a href={data.roster} className={link}>
            {t("教育局學校名冊 CSV")}
          </a>
          <a href={data.dss} className={link}>
            {t("2026/27直資學費表 PDF")}
          </a>
          {Object.entries(data.annual).map(([y, url]) => (
            <a key={y} className={link} href={url}>
              {y}/{String(Number(y) + 1).slice(-2)}
              {t("直資學費表 CSV")}
            </a>
          ))}
          {data.profiles.map((url, j) => (
            <a key={url} href={url} className={link}>
              {2022 + j}
              {t("年小學概覽 CSV")}
            </a>
          ))}
        </div>
      </section>
      <ParentFaq
        locale={locale}
        path={path}
        items={[
          {
            question: "私立小學有兩個校部，應該查哪一行？",
            answer:
              "先看錄取信的課程名稱。例如崇真2026/27英文小學部小一69,000元，國際小學部99,000元。相差30,000元是兩個校部的價差，不能當成年加幅。",
          },
          {
            question: "明年入小一，可以照今年的金額付款嗎？",
            answer:
              "2026/27只供下一屆家庭編預算。繳費前請核對入學年份、學生類別、每期金額及期數。若通知寫明待批，請校務處提供最新收費證明書。",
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
                title: feeIntro.title,
                description: feeIntro.intro,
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
                  { name: "93所直資及私立小學歷年學費", path },
                ],
                locale,
              ),
              datasetJsonLd({
                path,
                name: feeIntro.title,
                description: feeIntro.intro,
                locale,
                dateModified: "2026-12-16",
                temporalCoverage: "2022/2023–2026/2027",
                variableMeasured: [
                  "直資與私立小學小一全年學費",
                  "2025/26與2026/27學年按年加幅",
                  "五年小學學費趨勢",
                ],
                distributions: [
                  {
                    name: "93所直資及私立小學小一學費變化明細表 (CSV)",
                    contentUrl: `${assets}.csv`,
                    encodingFormat: "text/csv",
                  },
                  {
                    name: "一頁數據圖表摘要 (PDF)",
                    contentUrl: `${assets}.pdf`,
                    encodingFormat: "application/pdf",
                  },
                  {
                    name: "分享資訊圖 (PNG)",
                    contentUrl: `${assets}.png`,
                    encodingFormat: "image/png",
                  },
                  {
                    name: "數據摘要與引用口徑說明 (Markdown)",
                    contentUrl: `${assets}-press.md`,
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

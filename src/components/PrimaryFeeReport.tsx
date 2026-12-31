import { feeAnchor } from "@/lib/fee-anchor";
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

const schoolCount = new Set(data.rows.map((r) => r.id)).size;
const checked = data.rows.filter((r) => r.changes[3] && !r.changes[3].reference);
const raised = checked.filter((r) => r.changes[3]!.delta > 0).length;
const held = checked.filter((r) => r.changes[3]!.delta === 0).length;
const privateFees = checked.filter((r) => r.kind === "私立");
const increases = privateFees.filter((r) => r.changes[3]!.delta > 0).length;
const estimates = data.rows.filter((r) => r.changes[3]?.reference).length;
const unavailable = data.rows.length - checked.length - estimates;
const privateCurrent = data.rows
  .filter((r) => r.kind === "私立" && r.cells[4][1] !== "現行價")
  .map((r) => r.cells[4][0])
  .filter((amount): amount is number => typeof amount === "number")
  .sort((a, b) => a - b);
const privateMedian = (
  privateCurrent[Math.floor((privateCurrent.length - 1) / 2)] +
  privateCurrent[Math.floor(privateCurrent.length / 2)]
) / 2;

export const feeIntro = {
  title: `香港直資及私立小學學費變化｜${schoolCount}校逐年查`,
  intro: `香港${schoolCount}校${data.rows.length}項小一全年學費中，${checked.length}項可比較2025/26和2026/27，${raised}項加費、${held}項持平。查逐校收費原件，看優才小二升小三為何多付2,200港元。`,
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
    anchor: feeAnchor(r),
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
  const trend = data.rows.filter((r) => r.span);
  const privateTrend = trend.filter((r) => r.kind === "私立").length;
  const compare = ["115207", "510777", "540234", "543560", "553190"].map((id) =>
    rows.find((r) => r.id === id)!,
  );
  const feeLink = (id: string, name: string) => (
    <a className={link} href={`#fee-${id}`}>{t(name)}</a>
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
        <a className={link} href="#prior-fees">
          {t("核對上年學費")}
        </a>
        <a className={link} href="#grade-change">
          {t("升班與加費怎樣分")}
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
        id="fee-comparison"
        aria-labelledby="fee-comparison-title"
        className="scroll-mt-24 space-y-2 rounded-xl border-l-4 border-[var(--p-purple)] bg-purple-50/60 p-4 text-sm leading-relaxed text-[var(--p-fg)]"
      >
        <h2 id="fee-comparison-title" className="font-bold text-lg">
          {t(`為甚麼${schoolCount}所小學有${data.rows.length}項收費？`)}
        </h2>
        <p>
          {t("港學薈按教育局學校編號統計了21所直資和72所私立小學。蘇浙和崇真各有兩個校部，學費分開列。以崇真為例，2026/27英文小學部小一全年69,000港元，國際小學部99,000港元。填預算時，先對照錄取信上的校部。")}{" "}
          <a className={link} href="https://applications.edb.gov.hk/schoolsearch/schoolfee/514659.pdf">{t("崇真收費證明書")}</a>
        </p>
        <p>
          {t(
            `港學薈截至2026年12月16日核對了${schoolCount}校${data.rows.length}項小一全年學費。按同一校部和課程比較2025/26及2026/27，可比的${checked.length}項中有${raised}項加費、${held}項持平。其餘${estimates + unavailable}項不計升跌，其中${estimates}項僅供參考，${unavailable}項缺少可比金額。`,
          )}{" "}
          <a className={link} href="#method">{t("哪些原件可以用來算升幅？")}</a>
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
                  <a className={`${link} font-semibold`} href={`#${r.anchor}`}>{r.name}</a>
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
            "橫條越長，一年多付的金額越高。這五所學校只作預算示例，點校名可查兩屆收費原件。",
            )}
          </p>
        </div>
        <p className="mt-4">
          {t(
            `按2025/26和2026/27兩屆小一學費比較，21所直資小學的按年升幅中位數是3.68%，計算時包括9所凍費學校。私立的74項收費中，能核對兩年學費的${privateFees.length}項有${increases}項加費、${privateFees.length - increases}項持平。其餘${estimates + unavailable}項未能確認升幅，不能據此推算全港私校的加費比例。`,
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
          "培僑書院小一全年學費由2024/25的28,400元，加至2025/26的30,000元，2026/27再加至31,260元。兩次分別加了1,600元和1,260元。2026年《小學概覽》仍列30,000元，按這個金額編預算會少留1,260元。",
        )}{" "}
        {feeLink("560553", "核對培僑書院三屆收費")}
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
      <section id="prior-fees" className="scroll-mt-24 space-y-3">
        <h2 className={title}>{t("舊收費頁找不到，怎樣查上年學費？")}</h2>
        <p>
          {t("看同一年級的全年金額。保良局蔡繼有學校把兩年收費並排，2025/26小一每期9,075港元，2026/27每期9,891港元，均收11期。全年由99,825元增至108,801元，多8,976元，升8.99%。")}
          {" "}{feeLink("543560", "查蔡繼有收費及原件")}
        </p>
        <p>{t("遇到證書列出多個生效日，要看清楚哪一行適用於小一。香港西班牙學校一至四年級每年115,000元，2026年9月新增的收費列在中學部分。劍津英國學校一年級每期14,112元，收10期。這兩項的按年升幅都是0%。")}</p>
        <details className="rounded-xl border border-stone-300 p-4 text-sm leading-7">
          <summary className="cursor-pointer font-semibold">{t("再查18項舊學費，哪些原件仍可讀？")}</summary>
          <p className="mt-3">{t("2027年1月1日覆查。以下18項已包括在61項可比收費內。點校名可查該校逐年金額及文件連結。")}</p>
          <ul className="mt-3 list-disc space-y-3 pl-5">
            <li>
              {t("校方收費頁仍列2025/26金額。")}
              {feeLink("543560", "蔡繼有")}、{feeLink("567485", "啓新書院")}、{feeLink("569747", "智新書院")}、{feeLink("596140", "樹宏學校")}。
            </li>
            <li>
              {t("現行證書可核對小學收費及生效日。")}
              {feeLink("609498", "香港西班牙學校")}、{feeLink("617334", "劍津英國學校")}{t("的上年金額另對照舊檔，沒有用證書更新日推算升幅。")}
            </li>
            <li>
              {feeLink("553190", "弘立書院")}{t("的2026/27招生冊第11頁列的是2025/26學費，小一為240,320港元。中英文版所列金額相同，本次可查到該頁摘錄，未能重新下載全冊。")}
            </li>
            <li>
              {t("以下11項的舊連結本次未能重新開啟。上年金額按2026年12月核對時保存的教育局證書或校方收費頁摘錄復核，本年金額已重查教育局證書。")}
              <p className="mt-2">{t("教育局舊證書")}　{feeLink("603600", "德萃小學")}、{feeLink("216224", "神召會德萃書院")}、{feeLink("513725", "香港復臨學校")}、{feeLink("590371", "弘志學校")}、{feeLink("569836", "基督教國際學校")}、{feeLink("600814", "Discovery Montessori Academy")}、{feeLink("617393", "百卉九江書院")}、{feeLink("605638", "Stamford American School Hong Kong")}。</p>
              <p className="mt-2">{t("校方收費頁")}　{feeLink("131350", "聖三一堂小學")}、{feeLink("615285", "Invictus School")}、{feeLink("560138", "滬江維多利亞學校")}。</p>
            </li>
          </ul>
        </details>
      </section>

      <section id="grade-change" className="scroll-mt-24 space-y-3">
        <h2 className={title}>{t("優才小三沒有加費，為什麼家長多付2,200元？")}</h2>
        <table className="w-full text-left text-sm tabular-nums">
          <caption className="pb-2 text-left">{t("優才（楊殷有娣）書院小學部，本地學生全年學費（港元）")}</caption>
          <thead className="bg-stone-100">
            <tr>{["學年", "小二", "小三"].map((s) => <th key={s} scope="col" className="p-2">{t(s)}</th>)}</tr>
          </thead>
          <tbody>
            {["2025/26", "2026/27"].map((year) => (
              <tr key={year} className="border-b border-stone-200">
                <th scope="row" className="p-2">{year}</th>
                <td className="p-2">35,310</td><td className="p-2">37,510</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>{t("查學校有沒有加價，沿着小三一欄往下看。兩年都收37,510港元，按年升幅為0%。")}</p>
        <p>{t("算自己家裏要多付多少，從上年的小二看今年的小三。37,510減35,310，多付2,200港元，較上年多6.23%。若以小一學費乘六，便會漏算這類升班差額。")}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <a className={link} href={data.annual["2025"]}>{t("教育局2025/26直資收費表（CSV）")}</a>
          <a className={link} href="https://applications.edb.gov.hk/schoolsearch/schoolfee/543292.pdf">{t("優才2026/27收費證明書")}</a>
          <a className={link} href={localeHref("/blog/hong-kong-primary-school-fees-2026-27#grade-fees", locale)}>{t("對照陸慶濤小一加費例子")}</a>
        </div>
      </section>

      <section id="budget" className="scroll-mt-24 space-y-3">
        <h2 className={title}>{t("做六年預算，先分清兩種加費")}</h2>
        <p>
          {t(
            "同一年級隔年加費，和孩子升級後要交更多，是兩筆不同的開支。弘立書院一年級由2022/23的211,610元，逐年增至221,130元、231,080元、240,320元，2026/27為251,130元。五屆新生相隔四年，全年學費差39,520元，累計升18.68%。這筆差額不能當作同一名學生四年來多交的總額。",
          )}{" "}
          {feeLink("553190", "查弘立五屆收費")}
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
        <h2 id="fee-sources" className={title + " scroll-mt-24"}>{t("名單與收費原件")}</h2>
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
            "「舊證」和「校方存檔」連到互聯網檔案館保存的教育局原件或學校網頁。學年按收費適用期判斷。例如百卉九江書院的證書在2025年5月已可查閱，列明新收費由同年8月生效，故計入2025/26。存檔日期不等於生效日。部分舊網頁可能暫時無法開啟，可按校名在下列政府存檔的《小學概覽》查閱同期資料。概覽金額與證書不一致時，以適用學年的證書為準。",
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
            question: "怎樣分辨小學加費和升班後多付的學費？",
            answer: "查加費要比較同一校部、同一年級兩年的全年學費。優才小三在2025/26和2026/27都收37,510港元，升幅0%。從2025/26小二升到2026/27小三，學費由35,310增至37,510港元，家庭多付2,200港元。",
          },
          {
            question: "2026/27香港直資和私立小學的小一學費中位數是多少？",
            answer: `21所直資小學的小一全年學費中位數為28,600港元。私立小學的74項收費中，有${privateCurrent.length}項可確認本學年金額，中位數為${n(privateMedian)}港元。計算按年升幅還要核對上學年同一校部的收費，因此私立只有${privateFees.length}項可比。上方五年走勢表再限於連續五年有資料的${privateTrend}項私立收費。`,
          },
          {
            question: "私立小學的本年學費已核對，為甚麼升幅仍標作參考？",
            answer:
              "例如2026/27蘇浙小學校本地部小一全年58,000港元，國際部104,500港元。上學年本地部只查到《小學概覽》金額，國際部網頁未註明適用學年。兩個校部都可查本年預算，但都不計入已核對的加費項目。",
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
                dateModified: "2027-01-01",
                temporalCoverage: "2022/2027",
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

import { L, localeHref, type Locale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import {
  breadcrumbJsonLd,
  datasetJsonLd,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";
import { primaryNetArticles } from "@/lib/blog-clusters";
import nets from "@/content/p1-nets.json";
import ParentFaq from "@/components/ParentFaq";
import {
  partBYears,
  partBSources,
  summarize,
  type PartBYear,
} from "@/lib/p1-part-b";
import PartBTable from "@/components/PartBTable";

const path = "/lists/p1-allocation-2025";
const title = "font-serif text-2xl font-bold leading-snug";
const link = "underline underline-offset-4 decoration-[var(--p-purple)]";
const n = (v: number) => v.toLocaleString("en-US");
const rate = (x: number, total: number) => ((100 * x) / total).toFixed(1) + "%";
export default function PartBReport({ locale }: { locale: Locale }) {
  const t = (s: string) => L(s, locale);
  const go = (href: string, label: string) => (
    <a
      className={link}
      href={href.startsWith("/") ? localeHref(href, locale) : href}
    >
      {t(label)}
    </a>
  );
  const asset = "/data/p1-part-b-2024-25-" + locale;
  const rows = (year: PartBYear) =>
    partBYears[year].map((row) => {
      const item = nets.nets.find((s) => Number(s.net) === row.net)!;
      return {
        ...row,
        area: t(item.area_short.split(/[、（…]/)[0]),
        search: item.area + " " + L(item.area, "sc"),
        guide: primaryNetArticles[row.net],
      };
    });
  const years = ["2025", "2024"] as const;
  const labels = ["首三志願", "第四至十", "第十一及後"];
  return (
    <>
      <aside
        aria-label={t("研究核心結論")}
        className="mb-6 rounded-xl border-l-4 border-[var(--p-purple)] bg-purple-50/60 p-4 text-sm leading-relaxed text-[var(--p-fg)]"
      >
        <p className="m-0">
          <strong>{t("研究核心結論（教育局年報附錄五實錄）：")}</strong>
          {t(
            "2025 年按住址校網經統一派位乙部獲派的 17,088 名學童中，77.4%（13,218 人）獲派首三志願、15.2%（2,597 人）獲派第四至十志願、7.4%（1,273 人）獲派第十一及後；全港 36 個小一校網兩年變化可於下表逐網核對。",
          )}
        </p>
      </aside>
      <section className="rounded-2xl border border-stone-300 px-4 py-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-2 flex-wrap">
          <h2 className={title}>{t("36網合計，多少人獲派首三？")}</h2>
          <a className={link} href="#results">
            {t("查我的校網 ↓")}
          </a>
        </div>
        <div className="grid grid-cols-3 gap-x-2 mt-4 text-sm font-semibold">
          {labels.map((s, i) => (
            <div key={s} className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full shrink-0"
                style={{ background: ["#117364", "#c68226", "#9b4450"][i] }}
              />
              {t(s)}
            </div>
          ))}
        </div>
        {years.map((y) => {
          const x = summarize(y);
          return (
            <figure key={y} className="mt-4">
              <figcaption className="text-sm">
                {t(y + " 年 · 乙部 " + n(x.total) + " 人")}
              </figcaption>
              <div
                aria-hidden
                className="h-3 flex overflow-hidden my-2 rounded-sm"
              >
                {[x.top, x.mid, x.late].map((v, i) => (
                  <span
                    key={i}
                    style={{
                      width: (100 * v) / x.total + "%",
                      background: ["#117364", "#c68226", "#9b4450"][i],
                    }}
                  />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-x-2 tabular-nums">
                {[x.top, x.mid, x.late].map((v, i) => (
                  <div key={i}>
                    <span className="sr-only">{t(labels[i])}</span>
                    <b className="text-[21px] sm:text-2xl">
                      {rate(v, x.total)}
                    </b>
                    <span className="block text-sm">
                      {n(v)} {t("人")}
                    </span>
                  </div>
                ))}
              </div>
            </figure>
          );
        })}
        <p className="border-t border-stone-300 mt-5 pt-4">
          {t(
            "2025年有3,870人未獲派乙部首三，佔22.6%。當中1,273人列在「第十一及後」，已計入3,870人。兩年相比，36個校網中有29個的首三比例下降。",
          )}
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm mt-4">
          {[
            ["pdf", "一頁報告 PDF"],
            ["png", "分享圖 PNG"],
            ["csv", "36網兩年數據 CSV"],
            ["press.md", "媒體資料（Markdown）"],
          ].map(([ext, label]) => (
            <a key={ext} href={asset + (ext === "press.md" ? "-press.md" : "." + ext)} download className={link}>
              {t(label)}
            </a>
          ))}
        </div>
      </section>
      <section className="mt-7 space-y-3">
        <h2 className={title}>{t("40網和91網，首三比例只差0.6個百分點")}</h2>
        <p>
          {t(
            "假如兩區都方便返學，只看首三，2025年40網有779人獲派，佔1,074人的72.5%。91網有679人獲派，佔944人的71.9%。兩網看來差不多。",
          )}
        </p>
        <p>
          {t(
            "再看第十一及後，40網有117人（10.9%），91網有190人（20.1%）。如果一家人只看過三所學校，我會先陪他們走一遍第四至第十志願的上學路線，尤其要試放學後誰能接、趕不趕得及接另一個孩子。",
          )}
        </p>
        <p>
          {t(
            "34網則有320人未獲派首三，其中157人列在第四至第十，163人列在第十一及後。假如排第六的學校能由家人步行接送，排第四的卻要每天請人代接，先算清這筆開支，再決定還要不要照原來的次序填。",
          )}
        </p>
        <div className="flex gap-x-5 gap-y-2 flex-wrap text-sm">
          {[40, 91, 34].map((net) => (
            <span key={net}>
              {go("/blog/" + primaryNetArticles[net], net + "網選校攻略")}
            </span>
          ))}
          {go("/tools/p1-simulator", "試排乙部志願")}
        </div>
      </section>
      <PartBTable
        locale={locale}
        data={{ "2024": rows("2024"), "2025": rows("2025") }}
      />
      <section className="space-y-3">
        <h2 className={title}>
          {t("2026年已有全港數字，為何逐網只列到2025年？")}
        </h2>
        <p>
          {t(
            "教育局2026年5月29日公布，16,345名統一派位兒童中，14,093人獲派首三志願，佔86.2%。這個比例連甲部也算在內。公報另列甲部1,865人、乙部14,480人，沒有逐網分項。",
          )}
        </p>
        <p>
          {t(
            "甲部最多填三所。從14,093人扣除甲部獲派的1,865人，可推算全港乙部首三有12,228人，約佔14,480人的84.4%。這是按公報推算的全港數字，無法推算個別校網。",
          )}
        </p>
        <p>
          {t(
            "兩份資料的範圍也有差別。以2025年為例，公報列全港乙部17,298人，年報附錄五（甲）按住址校網加總為17,088人。表內只用後者，沒有把相差的210人分攤到各網。",
          )}
        </p>
        <p className="text-sm">
          {t(
            "計算方法　每網乙部人數為首三、第四至十、第十一及後三欄之和。各欄人數除以同網同年的乙部人數，百分比四捨五入至一位小數。合計先加人數再計比例。",
          )}
        </p>
        <div className="text-sm flex flex-wrap gap-4">
          {partBSources.map((s) => (
            <span key={s.year}>
              {go(s.url, s.year + "年度年報，第31–32頁")}
            </span>
          ))}
          {go(
            "https://www.info.gov.hk/gia/general/202505/30/P2025053000230.htm",
            "2025年派位公報",
          )}
          {go(
            "https://www.info.gov.hk/gia/general/202605/29/P2026052900265.htm",
            "2026年派位公報",
          )}
        </div>
        <p className="text-sm">{t("港學薈整理　2026年12月16日核對")}</p>
      </section>
      <ParentFaq
        locale={locale}
        path={path}
        items={[
          {
            question: "41網有82.8%獲派首三，第一志願有多大機會？",
            answer:
              "2025年41網有524人經乙部獲派，434人獲派首三。原表把第一至第三志願合併，沒有首選、次選或某一所學校的分項。若只接受一所，這個比例回答不了你的問題。",
          },
          {
            question: "校網只有幾所學校，為何仍有人列在第十一及後？",
            answer:
              "年報用「Beyond 10」歸類，沒有列出每個孩子實際填了多少所，亦沒有逐一列明獲派哪個志願。不能據此說家長一定填過第十一所，或孩子獲派了某一所學校。",
          },
          {
            question: "83網的首三比例是100%，值得為此搬家嗎？",
            answer:
              "2025年83網的分母只有5人。假設其中一人的結果不同，比例就差20個百分點。決定租樓前，先查門牌所屬校網，再逐一核對孩子能報讀和家人能接送的學校。",
          },
        ]}
      />
      <p className="mb-6">
        {t(
          "填表前，把首三志願遮住，再看餘下名單。哪一所獲派後你會放心去註冊？把它跟排在前面的學校再比一次。",
        )}{" "}
        {go("/blog/p1-central-allocation-form-2027", "用41網試填甲乙部")}
      </p>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            jsonLdGraph(locale, [
              webPageJsonLd({
                path,
                title: "全港 36 個小一校網統一派位乙部獲派比例（2024–2025）",
                description:
                  "按教育局《小一入學報告書》附錄五（甲）整理 36 個小一校網統一派位乙部獲派首三志願、第四至十志願及第十一志願以後人數與兩年比較。",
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
                  { name: "36網乙部首三志願及兩年比較", path },
                ],
                locale,
              ),
              datasetJsonLd({
                path,
                name: "全港 36 個小一校網統一派位乙部獲派比例（2024–2025）",
                description:
                  "按教育局官方年報附錄逐網彙整 36 個小一校網統一派位乙部總人數與首三、第四至十及第十一及後志願獲派比例。",
                locale,
                dateModified: "2026-12-16",
                temporalCoverage: "2024–2025",
                variableMeasured: [
                  "統一派位乙部總人數",
                  "首三志願獲派人數與比例",
                  "第四至十志願獲派人數與比例",
                  "第十一志願以後獲派人數與比例",
                ],
                distributions: [
                  {
                    name: "36個小一校網乙部獲派比例兩年比較表 (CSV)",
                    contentUrl: `${asset}.csv`,
                    encodingFormat: "text/csv",
                  },
                  {
                    name: "一頁數據圖表摘要 (PDF)",
                    contentUrl: `${asset}.pdf`,
                    encodingFormat: "application/pdf",
                  },
                  {
                    name: "分享資訊圖 (PNG)",
                    contentUrl: `${asset}.png`,
                    encodingFormat: "image/png",
                  },
                  {
                    name: "數據摘要與引用口徑說明 (Markdown)",
                    contentUrl: `${asset}-press.md`,
                    encodingFormat: "text/markdown",
                  },
                ],
              }),
            ]),
          ),
        }}
      />
    </>
  );
}

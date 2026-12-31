import type { Metadata } from "next";
import Image from "next/image";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { EDITORIAL_REVIEWER, METHODOLOGY_UPDATED_AT } from "@/lib/editorial-policy";
import { L, LOCALE_META, languageAlternates, localeHref, otherLocale, type Locale } from "@/lib/i18n";
import { REPORT_COUNT } from "@/lib/report-count";
import {
  ORGANIZATION_ID,
  SITE_CONTACT_EMAIL,
  breadcrumbJsonLd,
  jsonLdGraph,
  serializeJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";

const UPDATED_AT = "2026-12-19";

type TrustSection = { title: string; body: string[] };

const panel = "rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-bg)] p-5 sm:p-7";
const mutedBox = "rounded-xl border border-[var(--p-gray-300)] bg-[var(--p-gray-100)] p-5 sm:p-7";
const linkCls = "underline underline-offset-4 decoration-[var(--p-purple)] hover:decoration-2";

function buildTrustMeta(locale: Locale, path: string, title: string, description: string): Metadata {
  const tTitle = L(title, locale);
  const tDesc = L(description, locale);
  const canonical = localeHref(path, locale);
  return {
    title: tTitle,
    description: tDesc,
    alternates: { canonical, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      siteName: L("港学荟", locale),
      title: tTitle,
      description: tDesc,
      url: canonical,
      locale: LOCALE_META[locale].ogLocale,
      images: [{ url: "/og-home.png", width: 1200, height: 630, alt: tTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: tTitle,
      description: tDesc,
      images: ["/og-home.png"],
    },
  };
}

function TrustShell({
  locale,
  path,
  crumbLabel,
  title,
  lead,
  sections,
  pageType = "WebPage",
  children,
}: {
  locale: Locale;
  path: string;
  crumbLabel: string;
  title: string;
  lead: string;
  sections: TrustSection[];
  pageType?: "WebPage" | "AboutPage" | "ContactPage";
  children?: React.ReactNode;
}) {
  const t = (s: string) => L(s, locale);
  const schema = jsonLdGraph(locale, [
    {
      ...webPageJsonLd({ path, title, description: lead, locale, type: pageType }),
      dateModified: UPDATED_AT,
      about: { "@id": ORGANIZATION_ID },
    },
    breadcrumbJsonLd(
      path,
      [
        { name: "首頁", path: "/" },
        { name: crumbLabel, path },
      ],
      locale,
    ),
  ]);

  return (
    <main className="min-h-screen bg-[var(--p-bg)] text-[var(--p-fg)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <SiteHeader locale={locale} compact />
      <article className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--p-gray-300)] pb-4 text-sm text-[var(--p-secondary)]">
          <nav aria-label={t("麵包屑")} className="flex flex-wrap items-center gap-2">
            <a href={localeHref("/", locale)} className="no-underline hover:underline">
              {t("首頁")}
            </a>
            <span>/</span>
            <span className="text-[var(--p-fg)]">{t(crumbLabel)}</span>
          </nav>
          <a href={localeHref(path, otherLocale(locale))} className={linkCls}>
            {locale === "tc" ? "简体" : "繁體"}
          </a>
        </div>

        <header className="mb-10">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--p-secondary)]">
            {t(`港學薈 · 公開編輯與治理說明｜更新日期：${UPDATED_AT}`)}
          </p>
          <h1 className="font-serif text-3xl font-bold leading-tight sm:text-5xl">{t(title)}</h1>
          <p className="mt-4 text-lg leading-relaxed text-[var(--p-secondary)]">{t(lead)}</p>
        </header>

        <div className="space-y-5">
          {sections.map((section, idx) => (
            <section key={section.title} className={panel}>
              <h2 className="font-serif text-2xl font-bold">
                <span className="mr-3 font-mono text-sm text-[var(--p-secondary)]">
                  0{idx + 1}
                </span>
                {t(section.title)}
              </h2>
              <div className="mt-4 space-y-3">
                {section.body.map((p) => (
                  <p key={p} className="m-0 leading-8 text-[var(--p-secondary)]">
                    {t(p)}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {children}

        <section className={`mt-8 ${mutedBox}`}>
          <h2 className="font-serif text-lg font-bold">{t("相關規範與公開數據入口")}</h2>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <a href={localeHref("/about", locale)} className={linkCls}>
              {t("關於港學薈")}
            </a>
            <a href={localeHref("/about/data-methodology", locale)} className={linkCls}>
              {t(`資料來源與評估方法（${METHODOLOGY_UPDATED_AT}）`)}
            </a>
            <a href={localeHref("/contact", locale)} className={linkCls}>
              {t("聯絡與資料更正")}
            </a>
            <a href={localeHref("/partners", locale)} className={linkCls}>
              {t("商務合作與 Media Kit")}
            </a>
            <a href={localeHref("/privacy", locale)} className={linkCls}>
              {t("隱私與匿名回饋說明")}
            </a>
            <a href={localeHref("/terms", locale)} className={linkCls}>
              {t("使用條款與數據引用授權")}
            </a>
            <a href={localeHref("/lists", locale)} className={linkCls}>
              {t("四大開放研究數據專題")}
            </a>
          </div>
        </section>
      </article>
      <SiteFooter locale={locale} />
    </main>
  );
}

/* ==================== /about ==================== */
export function aboutMetadata(locale: Locale): Metadata {
  return buildTrustMeta(
    locale,
    "/about",
    "關於港學薈｜資料團隊、編輯獨立性與研究定位",
    "介紹港學薈（hkschool.guide）平台使命、官方一手資料整理標準、編輯審核責任人與零商業買榜原則，協助家長用實證比較香港幼稚園、小學與中學。",
  );
}

export function AboutPage({ locale }: { locale: Locale }) {
  const t = (s: string) => L(s, locale);
  return (
    <TrustShell
      locale={locale}
      path="/about"
      crumbLabel="關於港學薈"
      pageType="AboutPage"
      title="關於港學薈（hkschool.guide）"
      lead={`把香港教育局、家校會概覽及各校公開年報拆解成可複核的選校工具與數據專題；現覆蓋全港幼稚園、小學、中學名錄及 ${REPORT_COUNT} 份深度報告，全部內容免費公開查閱。`}
      sections={[
        {
          title: "我們解決甚麼問題",
          body: [
            "香港家長在選擇幼稚園、小學與中學時，最容易遇到資訊零散與口徑混用：例如把「大學聯招取錄（Offers）」直接當成「實際學士入讀率」，或只看去年《概覽》舊學費而少預留升班加費。",
            "港學薈將分散於教育局名冊、三學段學校概覽（KGP／PSP／SSP）、直資與私立學費證明書及學校周年報告的公開紀錄逐項標明適用學年、統計分母與原件連結，讓家長自己就能復核判斷。",
          ],
        },
        {
          title: "編輯審核與獨立性原則",
          body: [
            `本站所有公開數據整理、條目核對與讀者更正流程，統一由編輯審核責任人 ${EDITORIAL_REVIEWER} 署名把關。凡屬事實類欄目（收生名額、學費、授課語言、公開試成績與校網邊界），均以教育局及校方官方原件為準。`,
            "不設收費改評級、不接受學校付費置頂，亦不編造民間「Band 1/2/3」分數牌子；平台上若呈現編輯分析或條件式參考評級，會與官方原始事實明確分欄列示。",
          ],
        },
        {
          title: "四大旗艦公開數據專題",
          body: [
            "除了全港三學段名錄與 10 餘項交互計算工具，港學薈亦發布並持續維護 4 份可下載、可復算的開放數據專題：439 所中學授課語言與升學透明度、幼稚園停辦與 18 區空缺（708 筆校舍紀錄）、93 所直私小學五年學費變化，以及 36 個小一校網統一派位乙部兩年實錄。",
            "每一份數據專題均附對應地區匯總與逐校明細 CSV、一頁 PDF 摘要、分享資訊圖及引用口徑說明，歡迎家長、研究人員與新聞機構按規範引用。",
          ],
        },
      ]}
    >
      <section className={`mt-6 ${mutedBox}`}>
        <h2 className="font-serif text-xl font-bold">{t("快速核查核心資產")}</h2>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <a href={localeHref("/lists/secondary-emi-dse-2026", locale)} className={linkCls}>
            {t("439 校中學語言與升學透明度")}
          </a>
          <a href={localeHref("/lists/kg-closures-vacancies", locale)} className={linkCls}>
            {t("幼稚園停辦與 18 區空缺地圖")}
          </a>
          <a href={localeHref("/lists/primary-fee-changes", locale)} className={linkCls}>
            {t("93 所直私小學學費變化")}
          </a>
          <a href={localeHref("/lists/p1-allocation-2025", locale)} className={linkCls}>
            {t("36 網小一乙部派位兩年實錄")}
          </a>
          <a href={localeHref("/tools", locale)} className={linkCls}>
            {t("全套選校與升學計算工具")}
          </a>
        </div>
      </section>
    </TrustShell>
  );
}

/* ==================== /contact ==================== */
export function contactMetadata(locale: Locale): Metadata {
  return buildTrustMeta(
    locale,
    "/contact",
    "聯絡港學薈｜資料更正、學校年報提交與媒體引用查詢",
    `提供港學薈官方聯絡電郵（${SITE_CONTACT_EMAIL}）、微信與 WhatsApp 二維碼、學校最新周年報告或收費證明補件方式，以及媒體引用與商務合作聯絡指引。`,
  );
}

export function ContactPage({ locale }: { locale: Locale }) {
  const t = (s: string) => L(s, locale);
  return (
    <TrustShell
      locale={locale}
      path="/contact"
      crumbLabel="聯絡與資料更正"
      pageType="ContactPage"
      title="聯絡我們與資料更正入口"
      lead={`所有學校事實糾錯、校方補交最新周年報告、媒體引用及商務合作查詢，均由編輯與營運團隊（審核責任人：${EDITORIAL_REVIEWER}）透過官方電郵 ${SITE_CONTACT_EMAIL} 或以下渠道處理。`}
      sections={[
        {
          title: "讀者資料更正與勘誤",
          body: [
            "如發現任何頁面出現學費更新、中一自行面試日期調整、地址所屬校網核對差異，或官方年報已發布新一屆公開試及畢業生去向數字，歡迎連同「頁面網址、疑似有誤句子及學校／教育局官方連結」發送給我們。",
            "提交孩子入學相關通告協助核實前，請先遮蔽學生姓名、出生日期、申請編號及任何個人證件資料。",
          ],
        },
        {
          title: "學校提交最新公開文件",
          body: [
            "若貴校於「439 校中學透明度專題」暫列「尚待補證」（包括網站設有防火牆攔截或近期新上載《周年校務報告》），校方代表可直接傳送官網公開年報 PDF 連結。我們核對適用學年、分母及口徑後，將於下輪數據更新同步修訂。",
          ],
        },
        {
          title: "媒體與研究引用聯絡",
          body: [
            "本站 4 份公開數據專題隨附完整 CSV、一頁 PDF 及新聞摘要 Markdown，媒體報道按 CC BY-NC 4.0 口徑標明「資料來源：港學薈（hkschool.guide）」及對應專題頁網址即可直接取用圖表。",
          ],
        },
      ]}
    >
      <section className={`mt-6 ${panel}`} aria-labelledby="contact-email-title">
        <h2 id="contact-email-title" className="font-serif text-xl font-bold">
          {t("官方電郵聯絡（推薦）")}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--p-secondary)]">
          {t("如需傳送學校官方 PDF、申請開放數據授權或洽談合規教育內容贊助與聯盟合作，請直接寄信至：")}
        </p>
        <p className="mt-3 text-base font-semibold">
          <a href={`mailto:${SITE_CONTACT_EMAIL}`} className={linkCls}>
            {SITE_CONTACT_EMAIL}
          </a>
        </p>
        <ul className="mt-4 space-y-2 text-sm leading-6 text-[var(--p-secondary)]">
          <li>{t("【資料更正】：學校事實勘誤、最新收費證明或周年報告 PDF 補件。")}</li>
          <li>{t("【媒體引用】：開放研究數據集引用授權、圖表授權與新聞查證。")}</li>
          <li>{t("【商務合作】：合規展示廣告、教育服務聯盟或品牌內容贊助查詢（本站維持編輯獨立原則，不接受付費修改學校評級或官方事實數據）。")}</li>
        </ul>
      </section>

      <section className={`mt-6 ${mutedBox}`} aria-labelledby="contact-qr-title">
        <h2 id="contact-qr-title" className="font-serif text-xl font-bold">
          {t("現有官方聯絡二維碼")}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--p-secondary)]">
          {t("掃描以下微信或 WhatsApp 二維碼即可聯絡編輯更正組：")}
        </p>
        <div className="mt-5 flex flex-wrap gap-6">
          {[
            { name: "微信", src: "/brand/wechat-qr.jpg", width: 630 },
            { name: "WhatsApp", src: "/brand/whatsapp-qr.jpg", width: 515 },
          ].map((channel) => (
            <a
              key={channel.src}
              href={channel.src}
              target="_blank"
              rel="noreferrer"
              className="block text-center text-sm underline underline-offset-4"
            >
              <Image
                src={channel.src}
                width={channel.width}
                height={channel.width}
                alt={t(`${channel.name}聯絡二維碼`)}
                unoptimized
                className="mb-2 h-36 w-36 rounded-lg border border-[var(--p-gray-300)] bg-white object-contain p-1"
              />
              {t(`查看${channel.name}二維碼`)}
            </a>
          ))}
        </div>
        <p className="mt-5 rounded-lg border border-[var(--p-gray-300)] bg-[var(--p-bg)] p-4 text-sm leading-7">
          {t("更正訊息範本：頁面網址［　］；原句／欄位［　］；最新實況［　］；官方連結及適用學年［　］。")}
        </p>
      </section>
    </TrustShell>
  );
}

/* ==================== /privacy ==================== */
export function privacyMetadata(locale: Locale): Metadata {
  return buildTrustMeta(
    locale,
    "/privacy",
    "隱私政策、廣告 Cookie 與匿名家長回饋說明",
    "說明港學薈如何使用 Google Analytics 4 匿名訪問統計、第三方廣告（Google AdSense）Cookie 管理與退訂方式、商業合作披露，以及瀏覽器本地儲存與家長回饋 90 天清理機制。",
  );
}

export function PrivacyPage({ locale }: { locale: Locale }) {
  const t = (s: string) => L(s, locale);
  return (
    <TrustShell
      locale={locale}
      path="/privacy"
      crumbLabel="隱私說明"
      title="隱私政策與數據處理說明"
      lead="港學薈預設不設會員註冊登入；家長查詢學校名錄、使用計算器與下載開放數據集時，毋須提供姓名、電話或電郵等可識別個人資料。"
      sections={[
        {
          title: "家長匿名回饋的過濾與保存上限",
          body: [
            "單校深度報告底部的回饋表單採用匿名提交（/api/parent-feedback），設計上禁止填寫電郵（@）、網址、6 位以上連續電話號碼及可識別個別學生之細節，系統會在伺服器寫入前自動攔截含聯絡資訊的內容。",
            "待審回饋只會附帶目標學校代號、入學學年及 1–5 評分暫存於待審隊列，最長保存 90 天後自動到期清除；經編輯人工核對、去重並確認不含隱私資訊後，才會合入公開「已核實家長回饋」欄目展示，絕不直接自動公開未經審核的文字。",
          ],
        },
        {
          title: "候選學校清單與模擬工具數據位置",
          body: [
            "「我的候選清單」、小一／中一自行配對比較及學費計算器所選擇的學校與試算參數，主要保存於閣下個人瀏覽器本地（localStorage 或當前頁面網址查詢參數），不會上傳作個人畫像或向第三方售賣。",
          ],
        },
        {
          title: "訪問統計與瀏覽器基礎日誌",
          body: [
            "本站使用 Google Analytics 4 統計匯總層級的頁面瀏覽量、工具使用次數與流量來源，以改善網站載入速度及工具實用性，不會主動收集可識別個別兒童或家長身分的追蹤數據。",
          ],
        },
        {
          title: "第三方廣告服務（Google AdSense）與 Cookie 說明",
          body: [
            "本站接入 Google AdSense 及合資格第三方廣告合作夥伴投放展示廣告，以支持公開教育研究數據與免費選校工具的長期維護。包括 Google 在內的第三方供應商可能會使用 Cookie 或類似技術，根據訪客先前瀏覽本站或其他網站的紀錄展示相關廣告。",
            "Google 使用廣告 Cookie 後，Google 及其合作夥伴可按訪客瀏覽本站及互聯網其他網站的紀錄推送廣告。訪客可隨時透過下方「Google 廣告設定」停用個人化廣告，或前往第三方退訂平台選擇停用部分合作夥伴用於個人化廣告的 Cookie。",
            "針對歐洲經濟區（EEA）、英國及瑞士地區的訪客，本站按 Google 同意管理要求（IAB TCF v2.2）在載入個人化廣告或非必要儲存權限前先行徵詢明確同意；如有任何隱私或資料存取查詢，亦可電郵聯絡 jiayongchun001@gmail.com。",
          ],
        },
        {
          title: "商業聯盟連結、贊助披露與編輯獨立性",
          body: [
            "部分延伸工具頁或升學資源指南中可能附有明確標示的第三方教育課程、升學諮詢或家庭財務方案之聯盟（Affiliate）或贊助（Sponsored）連結。當閣下點擊並於合作方完成預約或購買時，本站可能獲得合規推廣佣金，但不會增加閣下的額外費用。",
            "所有商業合作外鏈均會在頁面鄰近位置以清晰文字說明並標註 rel=\"sponsored\" 屬性；本站所有學校官方事實、公開試統計與平台條件式評級均獨立整理，絕不因任何廣告投放或商業贊助而更改。",
          ],
        },
        {
          title: "2027/28 報名截止與放榜提醒訂閱資料",
          body: [
            "當閣下主動於「2027/28 重要報名截止與放榜提醒」表單（/api/alerts/subscribe）提交電郵地址及關注學段時，該資料僅用於發送所選學段之官方截止日、放榜註冊提醒及公開研究更新，並儲存於加密託管鍵值儲存服務中。",
            "本站絕不向任何第三方出售訂閱名單。閣下可隨時寄信至 jiayongchun001@gmail.com 要求立即停發及刪除相關電郵紀錄。",
          ],
        },
      ]}
    >
      <section className={`mt-6 ${mutedBox}`} aria-labelledby="ads-cookie-controls-title">
        <h2 id="ads-cookie-controls-title" className="font-serif text-xl font-bold">
          {t("廣告與 Cookie 偏好管理連結")}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--p-secondary)]">
          {t("閣下可隨時透過以下官方頁面查看廣告技術說明或管理個人化廣告偏好：")}
        </p>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className={linkCls}
            >
              {t("Google 廣告設定（管理或停用個人化廣告）")}
            </a>
          </li>
          <li>
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              className={linkCls}
            >
              {t("Google 廣告技術與隱私政策說明")}
            </a>
          </li>
          <li>
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className={linkCls}
            >
              {t("第三方個人化廣告退出入口（AboutAds / DAA）")}
            </a>
          </li>
        </ul>
      </section>
    </TrustShell>
  );
}

/* ==================== /terms ==================== */
export function termsMetadata(locale: Locale): Metadata {
  return buildTrustMeta(
    locale,
    "/terms",
    "使用條款、商業合作界線與公開數據引用規範",
    "說明港學薈公開研究數據集之 CC BY-NC 4.0 非商業署名使用規範、官方來源界線、廣告與商業聯盟獨立性原則，以及平台選校評級免責說明。",
  );
}

export function TermsPage({ locale }: { locale: Locale }) {
  return (
    <TrustShell
      locale={locale}
      path="/terms"
      crumbLabel="使用與引用條款"
      title="使用條款與數據引用授權"
      lead="瀏覽或使用港學薈（hkschool.guide）提供之名錄、數據專題與升學試算工具，即代表已知悉並同意以下關於資料口徑、非官方定位及引用授權之說明。"
      sections={[
        {
          title: "非官方立場與錄取免責聲明",
          body: [
            "港學薈為獨立教育資料整理與研究平台，並非香港特別行政區政府教育局、家庭與學校合作事宜委員會或任何學校的官方網站。",
            "站內呈列之「計分試算」「志願風險檢查」「平台條件式參考評級」及「15 年學費估算」，均僅供家庭整理選校次序與預算參考，不構成錄取承諾、排位預測或專業法律／教育諮詢意見。一切收生資格、學額、截止時間與學費，概以教育局及相關學校當屆最新官方公告為準。",
          ],
        },
        {
          title: "公開數據專題與 CC BY-NC 4.0 引用授權",
          body: [
            "本站 4 份公開研究數據專題所提供的結構化彙總數據集、一頁圖表 PDF 及 CSV 檔案，除另有註明者外，按 Creative Commons Attribution-NonCommercial 4.0（CC BY-NC 4.0）授權供個人閱讀、學校交流、學術研究及新聞報道免費非商業使用。",
            "轉載或引用時，請保留原始統計口徑、學年與統計分母（例如不得把「聯招取錄意向」寫成「實際學士入讀率」），並清楚註明「資料來源：港學薈（hkschool.guide）」及附回對應研究專題頁網址。未經書面同意，不得用於商業代寫、大量轉售或包裝為付費報告。",
          ],
        },
        {
          title: "學校原件版權歸屬與更正通知",
          body: [
            "本站引用的官方文件、學校周年報告數據及網頁節錄，其原始版權仍歸屬原發布學校或香港政府相關部門。如任何學校代表認為摘錄存在過時或口徑誤讀，請透過聯絡頁面通知編輯更正組，我們將在核實原件後迅速更新或補充備註。",
          ],
        },
        {
          title: "商業廣告、聯盟連結與獨立編輯防火牆",
          body: [
            "站內刊登之第三方展示廣告（含 Google AdSense）、明確標示之聯盟推廣連結或合作品牌贊助內容，均與學校事實資料核對及平台評估口徑完全分離。任何合作機構或廣告主均不得干預學校數據、排名或比較結果。",
            "閣下點擊商業合作連結跳轉至第三方網站後，相關服務合約、收費條款、個人資料收集與退費安排概由該第三方直接負責，港學薈不對第三方產品服務之履約或任何升學結果作擔保；若發現虛假或誤導陳述，歡迎電郵至 jiayongchun001@gmail.com 通知我們核查下架。",
          ],
        },
      ]}
    />
  );
}

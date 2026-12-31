import "server-only";

import primary from "@/content/selection-primary.json";
import secondary from "@/content/selection-secondary.json";
import kindergartens from "@/content/selection-kg.json";
import kgVacancyData from "@/content/kg-closures-vacancies.json";
import primaryFeeHistory from "@/content/primary-fee-history.json";
import events from "@/content/selection-events.json";
import calendar2027 from "@/content/admissions-calendar-2027.json";
import reportMeta from "@/content/report-meta.json";
import districts from "@/content/districts.json";
import { reportSchoolProfiles } from "@/lib/report-school-profiles";
import { S1_INTERVIEW_GUIDE_BY_ID, S1_OFFICIAL_DATES } from "@/lib/s1-matcher-data";
import { L, type Locale } from "@/lib/i18n";

export type TldrCell = {
  label: string;
  value: string;
  sub?: string;
  href?: string;
  hrefLabel?: string;
};

export type TldrAction = {
  href: string;
  label: string;
};

export type ReportTldrData = {
  stage: "kindergarten" | "primary" | "secondary";
  badge: string;
  cells: TldrCell[];
  takeaway?: string;
  actions: TldrAction[];
};

const districtSlugByZh = new Map(districts.map((d) => [d.zh, d.slug]));

type ReportMetaEntry = {
  n: string;
  d: string;
  h: string;
  c: string;
};

const metaBySlug = new Map<
  string,
  { stage: "kindergarten" | "primary" | "secondary"; entry: ReportMetaEntry }
>();
for (const entry of reportMeta.KG_REPORTS as ReportMetaEntry[]) {
  metaBySlug.set(entry.c, { stage: "kindergarten", entry });
}
for (const entry of reportMeta.PS_REPORTS as ReportMetaEntry[]) {
  metaBySlug.set(entry.c, { stage: "primary", entry });
}
for (const entry of reportMeta.SS_REPORTS as ReportMetaEntry[]) {
  metaBySlug.set(entry.c, { stage: "secondary", entry });
}

const primaryByReport = new Map(
  primary.filter((p) => p.report).map((p) => [p.report, p]),
);
const secondaryByReport = new Map(
  secondary.filter((s) => s.report).map((s) => [s.report, s]),
);

const feeHistoryById = new Map<string, (typeof primaryFeeHistory.rows)[number]>();
for (const row of primaryFeeHistory.rows) {
  if (!row.unit && !feeHistoryById.has(row.id)) {
    feeHistoryById.set(row.id, row);
  }
}
for (const row of primaryFeeHistory.rows) {
  if (!feeHistoryById.has(row.id)) {
    feeHistoryById.set(row.id, row);
  }
}

const kgByProfilePath = new Map(
  kindergartens.map((k) => [`/schools/kindergarten/${k.slug}`, k]),
);
const kgVacancyByProfilePath = Map.groupBy(
  kgVacancyData.schools.filter(s => s.profileSlug),
  s => "/schools/kindergarten/" + s.profileSlug,
);

const eventsBySchoolName = new Map<string, typeof events>();
for (const ev of events) {
  const list = eventsBySchoolName.get(ev.school) ?? [];
  list.push(ev);
  eventsBySchoolName.set(ev.school, list);
}

const calendarBySchoolName = new Map<string, typeof calendar2027>();
for (const item of calendar2027) {
  const list = calendarBySchoolName.get(item.school) ?? [];
  list.push(item);
  calendarBySchoolName.set(item.school, list);
}

function cleanExcerpt(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/評級|评级|[A-S][+＋]?級|[A-S][+＋]?级/.test(text)) return undefined;
  return text.trim();
}

function clip(text: string, max = 46): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1) + "…";
}

function vacancyLabel(code: string): string {
  if (code === "Y") return "有空缺";
  if (code === "P") return "正處理候補";
  if (code === "N") return "額滿";
  return code;
}

function matchSchoolEvent(schoolName: string): { text: string; url: string } | null {
  const evs = eventsBySchoolName.get(schoolName);
  if (evs && evs.length > 0) {
    const first = evs[0];
    return {
      text: `${first.what} ${first.start}`,
      url: first.source,
    };
  }
  const cals = calendarBySchoolName.get(schoolName);
  if (cals && cals.length > 0) {
    const first = cals[0];
    const dateRange = first.start && first.end ? `${first.start} 至 ${first.end}` : first.end || first.start;
    return {
      text: `${first.level} ${dateRange}`,
      url: first.source,
    };
  }
  return null;
}

export function getReportTldr(slug: string, locale: Locale): ReportTldrData | null {
  const t = (s: string) => (locale === "tc" ? s : L(s, locale));
  const metaInfo = metaBySlug.get(slug);
  const profiles = reportSchoolProfiles(slug);
  const p = primaryByReport.get(slug);
  const s = secondaryByReport.get(slug);

  if (p) {
    const feeRow = feeHistoryById.get(p.id);
    const feeChange = feeRow?.changes?.[3];
    let feeValue = "豁免學費（官立／資助）";
    let feeSub: string | undefined;
    let feeHref: string | undefined;
    let feeHrefLabel: string | undefined;

    if (p.kind === "直資" || p.kind === "私立") {
      if (p.cert) {
        feeValue = p.cert;
      } else if (feeRow?.cert) {
        feeValue = `小一全年 HK$${feeRow.cert.toLocaleString("en-US")}`;
      } else {
        feeValue = "直資／私立（見校方收費證明）";
      }
      if (feeChange && !feeChange.reference) {
        if (feeChange.delta > 0) {
          feeSub = `較上屆 +HK$${feeChange.delta.toLocaleString("en-US")}（+${feeChange.pct.toFixed(1)}%）`;
        } else if (feeChange.delta === 0) {
          feeSub = "2026/27 維持不變";
        }
      } else if (p.effective) {
        feeSub = `${p.effective} 生效`;
      }
      feeHref = `https://applications.edb.gov.hk/schoolsearch/schoolfee/${p.id}.pdf`;
      feeHrefLabel = "教育局收費證明書";
    }

    const ev = matchSchoolEvent(p.name);
    const netLabel = p.net ? `${p.net} 校網` : "不參加統一派位（直私獨立收生）";
    const netHref = p.net ? `/lists/primary-net-${p.net}` : "/lists/primary-fee-changes";
    const netHrefLabel = p.net ? `查看 ${p.net} 網小學` : "查全港直私小學學費";

    const cells: TldrCell[] = [
      {
        label: t("類別與校網"),
        value: t(`${p.district} · ${p.kind}${p.sex}校`),
        sub: t(netLabel),
        href: netHref,
        hrefLabel: t(netHrefLabel),
      },
      {
        label: t("2026/27 小一學費"),
        value: t(feeValue),
        sub: feeSub ? t(feeSub) : undefined,
        href: feeHref,
        hrefLabel: feeHrefLabel ? t(feeHrefLabel) : undefined,
      },
      {
        label: t("語言與上學節奏"),
        value: t(p.lang),
        sub: t(`上午 ${p.start} 上學 · 小一全科 ${p.assess[0]} 測 ${p.assess[1]} 考`),
      },
      {
        label: t("升中銜接關係"),
        value: t(p.route || "2026《小學概覽》未列一條龍、直屬或聯繫中學"),
      },
      {
        label: t("近期官方節點"),
        value: t(ev ? ev.text : p.net ? "自行分配與統一派位按教育局 2027 日程" : "留意校方公布之小一申請及插班期"),
        href: ev ? ev.url : "/tools/admissions-calendar-2027",
        hrefLabel: t(ev ? "校方公告" : "2027 報名日曆"),
      },
    ];

    const actions: TldrAction[] = [
      ...(p.net
        ? [
            { href: `/lists/primary-net-${p.net}`, label: t(`${p.net} 網課節及測考`) },
            { href: "/lists/p1-allocation-2025", label: t("36 網乙部首三比例") },
            { href: "/tools/p1-simulator", label: t("乙部志願模擬器") },
          ]
        : [
            { href: "/lists/primary-fee-changes", label: t("93 所直私小學歷年學費") },
            { href: "/lists/primary-pairs", label: t("同校網小學並排比較") },
          ]),
      { href: "/tools/admissions-calendar-2027", label: t("報名、插班及面試日曆") },
    ];

    return {
      stage: "primary",
      badge: t("小學 10 秒速查 · 官方資料核對"),
      cells,
      takeaway: cleanExcerpt(metaInfo?.entry.h) ? t(cleanExcerpt(metaInfo?.entry.h)!) : undefined,
      actions,
    };
  }

  if (s) {
    const distSlug = districtSlugByZh.get(s.district);
    const guideSlug = S1_INTERVIEW_GUIDE_BY_ID[s.id];
    const ev = matchSchoolEvent(s.name);
    const isDp = s.dp === "接受自行分配申請";
    const mathStatus = s.en.includes("數學")
      ? "英文欄列數學，另查年級和班組安排"
      : s.mix.includes("數學")
        ? "僅班組欄列數學"
        : "詳見《中學概覽》分科表";

    const cells: TldrCell[] = [
      {
        label: t("地區與類別"),
        value: t(`${s.district} · ${s.kind}${s.sex}校`),
        sub: t(s.classes ? `2026/27 中一 ${s.classes} 班` : "中一班數未列"),
        href: distSlug ? `/lists/${distSlug}-secondary-dse-english#s${s.id}` : undefined,
        hrefLabel: distSlug ? t("區內中學升學對照") : undefined,
      },
      {
        label: t("學費與收生途徑"),
        value: t(
          s.kind === "直資" || s.kind === "按位津貼"
            ? `${s.kind}（當屆學費見校方收費證明）`
            : "豁免學費（官立／資助）",
        ),
        sub: t([s.dp || "校本申請", s.central].filter(Boolean).join(" · ")),
      },
      {
        label: t("2027/28 初中擬開科目（英文欄）"),
        value: t(s.en && s.en !== "-" ? clip(s.en, 44) : "英文欄未列科目"),
        sub: t(mathStatus),
      },
      {
        label: t("公開試及升學實證"),
        value: t(
          s.exam
            ? `${s.outcomeScope}（${s.exam.cohort}）`
            : "尚待補證（不作估算排名）",
        ),
        sub: t(s.exam ? clip(s.exam.results[0], 50) : s.outcomeGap?.note ? clip(s.outcomeGap.note, 50) : "見分區核查清單"),
        href: distSlug ? `/lists/${distSlug}-secondary-dse-english#s${s.id}` : undefined,
        hrefLabel: distSlug ? t("查看分母與原件") : undefined,
      },
      {
        label: t("2027 重要節點"),
        value: t(
          ev
            ? ev.text
            : isDp
              ? `自行交表 ${S1_OFFICIAL_DATES.dpApply}`
              : "非派位直資校本收生（日期見校網）",
        ),
        sub: t(isDp ? `正取生通知 ${S1_OFFICIAL_DATES.offerNotice}` : "留意承諾書取回限期 2027-04-08"),
        href: ev ? ev.url : "/tools/s1-discretionary-matcher",
        hrefLabel: t(ev ? "校方公告" : "中一自行配對器"),
      },
    ];

    const actions: TldrAction[] = [
      { href: "/tools/s1-discretionary-matcher", label: t("中一自行兩校配對器") },
      ...(guideSlug ? [{ href: `/blog/${guideSlug}`, label: t("2027 面試及收生指南") }] : []),
      ...(distSlug
        ? [{ href: `/lists/${distSlug}-secondary-dse-english#s${s.id}`, label: t("同區中學 DSE 及語言") }]
        : []),
      { href: "/tools/admissions-calendar-2027", label: t("報名、插班及面試日曆") },
    ];

    return {
      stage: "secondary",
      badge: t("中學 10 秒速查 · 官方資料核對"),
      cells,
      takeaway: cleanExcerpt(metaInfo?.entry.h) ? t(cleanExcerpt(metaInfo?.entry.h)!) : undefined,
      actions,
    };
  }

  // Kindergarten or international / multi-campus school report
  const singleProfile = profiles.length === 1 ? profiles[0] : null;
  const kgFee = singleProfile ? kgByProfilePath.get(singleProfile.href) : undefined;
  const kgRows = singleProfile ? kgVacancyByProfilePath.get(singleProfile.href) : undefined;
  const kgVac = kgRows?.length === 1 ? kgRows[0] : undefined;

  if (metaInfo?.stage === "kindergarten" || kgFee || kgVac) {
    const distName = kgFee?.district || kgVac?.districtZh || singleProfile?.district || metaInfo?.entry.d || "";
    const distSlug = districtSlugByZh.get(distName);
    const schoolName = kgVac?.nameTc || kgFee?.name || singleProfile?.name || metaInfo?.entry.n || "";
    const ev = schoolName ? matchSchoolEvent(schoolName) : null;

    const cells: TldrCell[] = [];
    if (distName || kgFee?.address) {
      cells.push({
        label: t("地區與校舍"),
        value: t(distName || "全港幼稚園"),
        sub: kgFee?.address ? t(kgFee.address) : profiles.length > 1 ? t(`報告涵蓋 ${profiles.length} 個相關校舍`) : undefined,
        href: singleProfile?.href,
        hrefLabel: singleProfile ? t("學校名錄檔案") : undefined,
      });
    }
    if (kgFee) {
      const feeParts = [
        kgFee.free ? `${kgFee.free} 半日 K1 免費` : "",
        kgFee.day ? `全日班 K1：${kgFee.day}` : "",
      ].filter(Boolean);
      cells.push({
        label: t("2026/27 K1 學費"),
        value: t(feeParts.join(" · ") || kgFee.basis),
        sub: t(kgFee.basis),
        href: kgFee.url,
        hrefLabel: t("2026/27 幼稚園概覽原表"),
      });
    }
    if (kgRows && kgRows.length > 1 && singleProfile) {
      cells.push({
        label: t("2026/27 K1–K3 空缺"),
        value: t(`教育局分列 ${kgRows.length} 個校址，空缺須逐址查閱`),
        sub: t("2026-11-03 紀錄，現時空缺請向校方確認"),
        href: singleProfile.href + "#school-evidence",
        hrefLabel: t("按校址查空缺"),
      });
    } else if (kgVac) {
      cells.push({
        label: t("2026/27 K1–K3 空缺"),
        value: t(`K1 ${vacancyLabel(kgVac.k1)} · K2 ${vacancyLabel(kgVac.k2)} · K3 ${vacancyLabel(kgVac.k3)}`),
        sub: t(`教育局 ${kgVac.asAt} 紀錄（SCRN ${kgVac.scrn}），現時空缺請向校方確認`),
        href: "/lists/kg-closures-vacancies",
        hrefLabel: t("查 708 筆校舍空缺紀錄"),
      });
    } else {
      cells.push({
        label: t("2026/27 K1–K3 空缺"),
        value: t(
          profiles.length > 1
            ? "多校舍或聯校報告，請按個別校舍名稱查空缺"
            : "未列於 2026-11-03 參加計劃空缺 CSV（私立／未公布）",
        ),
        href: "/lists/kg-closures-vacancies",
        hrefLabel: t("18 區停辦與空缺地圖"),
      });
    }
    cells.push({
      label: t("近期官方節點"),
      value: t(ev ? ev.text : "留意 2027/28 幼稚園 K1 申請及統一註冊期"),
      href: ev ? ev.url : "/tools/admissions-calendar-2027",
      hrefLabel: t(ev ? "校方公告" : "2027 報名日曆"),
    });

    const actions: TldrAction[] = [
      { href: "/tools/kg-subsidy-calculator", label: t("幼稚園學費減免計算機") },
      { href: "/lists/kg-closures-vacancies", label: t("18 區停辦與 K1 空缺地圖") },
      ...(distSlug
        ? [
            { href: `/lists/${distSlug}-kg-free-half-day`, label: t(`${distName}免費半日班`) },
            { href: `/lists/${distSlug}-kg-full-day`, label: t(`${distName}全日班學費表`) },
          ]
        : []),
      { href: "/tools/admissions-calendar-2027", label: t("報名、插班及面試日曆") },
    ];

    return {
      stage: "kindergarten",
      badge: t("幼稚園 10 秒速查 · 官方資料核對"),
      cells,
      takeaway: cleanExcerpt(metaInfo?.entry.h) ? t(cleanExcerpt(metaInfo?.entry.h)!) : undefined,
      actions,
    };
  }

  // Fallback for remaining reports (e.g., international / ESF / special schools not in local selection-*.json)
  if (!metaInfo) return null;
  const stage = metaInfo.stage;
  const stageLabel = stage === "secondary" ? "中學" : "小學";
  const excerpt = cleanExcerpt(metaInfo.entry.h);

  const cells: TldrCell[] = [
    {
      label: t("地區與學段"),
      value: t(`${metaInfo.entry.d} · ${stageLabel}`),
      sub: singleProfile ? t(singleProfile.name) : profiles.length > 1 ? t(`涵蓋 ${profiles.length} 個相關校舍`) : undefined,
      href: singleProfile?.href,
      hrefLabel: singleProfile ? t("學校名錄檔案") : undefined,
    },
    {
      label: t("學費與收生核對"),
      value: t("屬非本地／國際或獨立收生學校，學費與債券按校方當屆通告為準"),
      href: "/tools/admissions-calendar-2027",
      hrefLabel: t("2027 報名日曆"),
    },
  ];
  if (excerpt) {
    cells.push({
      label: t("報告核查摘要"),
      value: t(excerpt),
    });
  }

  const actions: TldrAction[] =
    stage === "secondary"
      ? [
          { href: "/tools/s1-discretionary-matcher", label: t("中一自行配對器") },
          { href: "/lists/secondary-dse-english", label: t("全港中學名單") },
          { href: "/tools/admissions-calendar-2027", label: t("報名日曆") },
        ]
      : [
          { href: "/lists/primary-fee-changes", label: t("直私小學歷年學費") },
          { href: "/lists", label: t("全港選校名單") },
          { href: "/tools/admissions-calendar-2027", label: t("報名日曆") },
        ];

  return {
    stage,
    badge: t(`${stageLabel} 10 秒速查 · 官方資料核對`),
    cells,
    actions,
  };
}

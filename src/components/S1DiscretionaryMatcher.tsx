"use client";

import { useEffect, useRef, useState } from "react";
import { localeHref, type Locale } from "@/lib/locale";
import type { S1MatcherDistrict, S1MatcherSchool } from "@/lib/s1-matcher-data";

type StudentSex = "all" | "男" | "女";
type DpFilter = "all" | "dp" | "non-dp";
type LangFilter = "all" | "mathEn" | "mathMix";
type EvidenceFilter = "all" | "degree" | "guide" | "interview";

const control =
  "w-full rounded-lg border border-stone-300 bg-transparent px-2.5 py-2 text-base";
const link = "underline underline-offset-4 decoration-[var(--p-purple)]";
const badgeBase =
  "inline-block rounded px-2 py-0.5 text-xs font-semibold";

function RuleBadge({
  level,
  locale,
}: {
  level: "ok" | "warn" | "conflict";
  locale: Locale;
}) {
  const t = (tc: string, sc: string) => (locale === "tc" ? tc : sc);
  if (level === "conflict") {
    return (
      <span className={`${badgeBase} bg-rose-100 text-rose-900`}>
        {t("衝突／留意", "冲突／留意")}
      </span>
    );
  }
  if (level === "warn") {
    return (
      <span className={`${badgeBase} bg-amber-100 text-amber-900`}>
        {t("須確認", "须确认")}
      </span>
    );
  }
  return (
    <span className={`${badgeBase} bg-emerald-100 text-emerald-900`}>
      {t("通過", "通过")}
    </span>
  );
}

export default function S1DiscretionaryMatcher({
  initialSchools,
  totalSchools,
  dataUrl,
  districts,
  locale,
}: {
  initialSchools: S1MatcherSchool[];
  totalSchools: number;
  dataUrl: string;
  districts: S1MatcherDistrict[];
  locale: Locale;
}) {
  const t = (tc: string, sc: string) => (locale === "tc" ? tc : sc);
  const href = (path: string) => localeHref(path, locale);

  const [allSchools, setAllSchools] = useState<S1MatcherSchool[] | null>(null);
  const [loadingAll, setLoadingAll] = useState(false);
  const fetchPromiseRef = useRef<Promise<void> | null>(null);

  const ensureAllSchools = () => {
    if (allSchools) return;
    if (!fetchPromiseRef.current) {
      setLoadingAll(true);
      fetchPromiseRef.current = fetch(dataUrl, { cache: "force-cache" })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<S1MatcherSchool[]>;
        })
        .then((rows) => {
          setAllSchools(rows);
        })
        .catch(() => {
          fetchPromiseRef.current = null;
        })
        .finally(() => {
          setLoadingAll(false);
        });
    }
  };

  useEffect(() => {
    ensureAllSchools();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataUrl]);

  const schools = allSchools ?? initialSchools;

  const [choice1Id, setChoice1Id] = useState<number | null>(null);
  const [choice2Id, setChoice2Id] = useState<number | null>(null);

  const [q, setQ] = useState("");
  const [studentSex, setStudentSex] = useState<StudentSex>("all");
  const [districtSlug, setDistrictSlug] = useState("all");
  const [dpFilter, setDpFilter] = useState<DpFilter>("all");
  const [kindFilter, setKindFilter] = useState("all");
  const [langFilter, setLangFilter] = useState<LangFilter>("all");
  const [evidenceFilter, setEvidenceFilter] = useState<EvidenceFilter>("all");
  const [visibleCount, setVisibleCount] = useState(24);

  const hasActiveFilter =
    q.trim().length > 0 ||
    studentSex !== "all" ||
    districtSlug !== "all" ||
    dpFilter !== "all" ||
    kindFilter !== "all" ||
    langFilter !== "all" ||
    evidenceFilter !== "all";

  const byId = new Map(schools.map((s) => [s.id, s]));
  const c1 = choice1Id !== null ? byId.get(choice1Id) ?? null : null;
  const c2 = choice2Id !== null ? byId.get(choice2Id) ?? null : null;

  const setSlot = (slot: 1 | 2, id: number) => {
    if (slot === 1) {
      if (choice2Id === id) setChoice2Id(choice1Id);
      setChoice1Id(id);
    } else {
      if (choice1Id === id) setChoice1Id(choice2Id);
      setChoice2Id(id);
    }
  };

  const applyPreset = (id1: number, id2: number, sex: StudentSex) => {
    setChoice1Id(id1);
    setChoice2Id(id2);
    setStudentSex(sex);
  };

  // Diagnostics between c1 and c2
  const selectedList = [c1, c2].filter((x): x is S1MatcherSchool => x !== null);
  const sharedDates =
    c1 && c2
      ? [...new Set(c1.interviews.map((i) => i.date))].filter((d) =>
          c2.interviews.some((i) => i.date === d),
        )
      : [];

  const sexConflict = (() => {
    if (c1 && c2 && c1.sex !== c2.sex && c1.sex !== "男女" && c2.sex !== "男女") {
      return true;
    }
    if (studentSex !== "all") {
      return selectedList.some((s) => s.sex !== "男女" && s.sex !== studentSex);
    }
    return false;
  })();

  const nonDpSchools = selectedList.filter((s) => !s.isParticipatingDp);
  const dpCount = selectedList.filter((s) => s.isParticipatingDp).length;

  const query = q.trim().toLowerCase();
  const filtered = schools.filter((s) => {
    if (studentSex !== "all" && s.sex !== "男女" && s.sex !== studentSex) {
      return false;
    }
    if (districtSlug !== "all" && s.districtSlug !== districtSlug) return false;
    if (dpFilter === "dp" && !s.isParticipatingDp) return false;
    if (dpFilter === "non-dp" && s.isParticipatingDp) return false;
    if (kindFilter !== "all" && s.kind !== kindFilter) return false;
    if (langFilter === "mathEn" && !s.mathEn) return false;
    if (langFilter === "mathMix" && !s.mathMix) return false;
    if (evidenceFilter === "degree" && !s.hasDegreeEnrolled) return false;
    if (evidenceFilter === "guide" && !s.interviewGuide) return false;
    if (evidenceFilter === "interview" && s.interviews.length === 0) return false;
    if (query && !s.searchText.includes(query)) return false;
    return true;
  });

  const shown = filtered.slice(0, visibleCount);

  return (
    <div className="space-y-8">
      {/* Top Pairing Workbench */}
      <section
        id="workbench"
        className="rounded-2xl border-2 border-[var(--p-fg)] bg-[var(--p-card)] p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold">
            {t("兩校配對診斷台（志願一 vs 志願二）", "两校配对诊断台（志愿一 vs 志愿二）")}
          </h2>
          <div className="flex flex-wrap gap-3 text-sm">
            <button
              type="button"
              onClick={() => {
                setChoice1Id(choice2Id);
                setChoice2Id(choice1Id);
              }}
              disabled={!c1 && !c2}
              className={`${link} cursor-pointer disabled:opacity-40`}
            >
              {t("對調次序", "对调次序")}
            </button>
            <button
              type="button"
              onClick={() => {
                setChoice1Id(null);
                setChoice2Id(null);
              }}
              disabled={!c1 && !c2}
              className={`${link} cursor-pointer disabled:opacity-40`}
            >
              {t("清空重選", "清空重选")}
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[var(--p-secondary)]">
            {t("快速示範：", "快速示范：")}
          </span>
          <button
            type="button"
            data-preset="clash"
            onClick={() => applyPreset(213, 154, "女")}
            className="cursor-pointer rounded-md border border-stone-300 px-2.5 py-1 hover:bg-stone-100"
          >
            {t("撞期示例：瑪利諾修院 + 嘉諾撒聖心", "撞期示例：玛利诺修院 + 嘉诺撒圣心")}
          </button>
          <button
            type="button"
            data-preset="boys"
            onClick={() => applyPreset(128, 309, "男")}
            className="cursor-pointer rounded-md border border-stone-300 px-2.5 py-1 hover:bg-stone-100"
          >
            {t("跨區男校：皇仁 + 聖若瑟", "跨区男校：皇仁 + 圣若瑟")}
          </button>
          <button
            type="button"
            data-preset="dss"
            onClick={() => applyPreset(3, 399, "女")}
            className="cursor-pointer rounded-md border border-stone-300 px-2.5 py-1 hover:bg-stone-100"
          >
            {t("直資＋資助邊界：拔萃女書院 + 協恩", "直资＋资助边界：拔萃女书院 + 协恩")}
          </button>
        </div>

        {/* Two slots */}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {([
            [1, c1, t("志願一（最心儀首選）", "志愿一（最心仪首选）")],
            [2, c2, t("志願二（第二選擇／穩陣配搭）", "志愿二（第二选择／稳阵配搭）")],
          ] as const).map(([slot, school, label]) => (
            <div
              key={slot}
              className="rounded-xl border border-stone-300 bg-white/70 p-4 text-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--p-purple)]">
                  {label}
                </span>
                {school && (
                  <button
                    type="button"
                    onClick={() => (slot === 1 ? setChoice1Id(null) : setChoice2Id(null))}
                    className={`${link} cursor-pointer text-xs`}
                  >
                    {t("移除", "移除")}
                  </button>
                )}
              </div>
              {school ? (
                <div className="mt-2 space-y-1.5">
                  <h3 className="font-serif text-lg font-bold">{school.name}</h3>
                  <p className="text-xs text-[var(--p-secondary)]">
                    {school.district} · {school.kind} · {school.sex}
                    {school.classes ? ` · ${t("中一", "中一")}${school.classes}${t("班", "班")}` : ""}
                  </p>
                  <p className="text-xs font-semibold">
                    {school.isParticipatingDp
                      ? t("✓ 參加自行分配（佔 2 個名額之一）", "✓ 参加自行分配（占 2 个名额之一）")
                      : school.isTiI
                        ? t("◆ 賽馬會體藝中學（校本申請，不佔 2 個自行名額）", "◆ 赛马会体艺中学（校本申请，不占 2 个自行名额）")
                        : t("◆ 非派位直資（校本申請，不佔 2 個自行名額）", "◆ 非派位直资（校本申请，不占 2 个自行名额）")}
                  </p>
                  {school.interviews.length > 0 ? (
                    <div className="space-y-1 pt-1">
                      {school.interviews.map((iv) => (
                        <p key={iv.date + iv.what} className="text-xs">
                          <span className="rounded bg-stone-200 px-1.5 py-0.5 font-mono font-semibold">
                            {iv.date}
                          </span>{" "}
                          {iv.what}（
                          <a className={link} href={iv.source}>
                            {t("原件", "原件")}
                          </a>
                          ）
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--p-secondary)]">
                      {t("尚未錄得 2027 面試日，請查學校網站公告。", "尚未录得 2027 面试日，请查学校网站公告。")}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-xs">
                    {school.interviewGuide && (
                      <a className={link} href={href(`/blog/${school.interviewGuide}`)}>
                        {t("2027 面試指南", "2027 面试指南")}
                      </a>
                    )}
                    {school.report && (
                      <a className={link} href={href(`/reports/${school.report}`)}>
                        {t("深度報告", "深度报告")}
                      </a>
                    )}
                    <a
                      className={link}
                      href={href(`/lists/${school.districtSlug}-secondary-dse-english#s${school.id}`)}
                    >
                      {t("升學實證", "升学实证")}
                    </a>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-[var(--p-secondary)]">
                  {t(
                    "從下方 439 所中學名單點選「設為志願" + (slot === 1 ? "一" : "二") + "」，或點上方示範組合。",
                    "从下方 439 所中学名单点选「设为志愿" + (slot === 1 ? "一" : "二") + "」，或点上方示范组合。",
                  )}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Rule checks */}
        {selectedList.length > 0 && (
          <div className="mt-5 space-y-3 border-t border-stone-300 pt-4 text-sm" aria-live="polite">
            <h3 className="font-serif text-lg font-bold">
              {t("配對檢查結果", "配对检查结果")}
            </h3>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              <li className="rounded-lg border border-stone-300 bg-white/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <strong>{t("1. 自行分配名額規則", "1. 自行分配名额规则")}</strong>
                  <RuleBadge
                    level={nonDpSchools.length > 0 ? "warn" : "ok"}
                    locale={locale}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed">
                  {nonDpSchools.length > 0
                    ? t(
                        `已選學校包含非派位直資或體藝（${nonDpSchools.map((s) => s.name).join("、")}），不佔教育局 2 所自行名額，可另行申請；若在 2027-04-08 前保留直資承諾書，須放棄派位自行學位。`,
                        `已选学校包含非派位直资或体艺（${nonDpSchools.map((s) => s.name).join("、")}），不占教育局 2 所自行名额，可另行申请；若在 2027-04-08 前保留直资承诺书，须放弃派位自行学位。`,
                      )
                    : t(
                        `已選 ${dpCount} 所均屬參加派位中學，符合「最多申請 2 所」規定；若同時獲兩校正取，系統按志願一分配。`,
                        `已选 ${dpCount} 所均属参加派位中学，符合「最多申请 2 所」规定；若同时获两校正取，系统按志愿一分配。`,
                      )}
                </p>
              </li>

              <li className="rounded-lg border border-stone-300 bg-white/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <strong>{t("2. 2027 面試日期撞期檢查", "2. 2027 面试日期撞期检查")}</strong>
                  <RuleBadge
                    level={
                      sharedDates.length > 0
                        ? "conflict"
                        : c1 && c2 && c1.interviews.length > 0 && c2.interviews.length > 0
                          ? "ok"
                          : "warn"
                    }
                    locale={locale}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed">
                  {sharedDates.length > 0
                    ? t(
                        `留意撞期風險：兩校均在 ${sharedDates.join("、")} 安排面試，部分名校明確不設因個人理由改期，報名前須先向兩校確認具體時段能否錯開。`,
                        `留意撞期风险：两校均在 ${sharedDates.join("、")} 安排面试，部分名校明确不设因个人理由改期，报名前须先向两校确认具体时段能否错开。`,
                      )
                    : c1 && c2 && c1.interviews.length > 0 && c2.interviews.length > 0
                      ? t(
                          "兩校已核實的 2027 面試日期沒有重疊，仍須留意會否有同日額外輪次或交通緩衝。",
                          "两校已核实的 2027 面试日期没有重叠，仍须留意会否有同日额外轮次或交通缓冲。",
                        )
                      : t(
                          "暫缺兩校完整面試日比對，交表前請直接到學校官網確認 2027 年面試日期。",
                          "暂缺两校完整面试日比对，交表前请直接到学校官网确认 2027 年面试日期。",
                        )}
                </p>
              </li>

              <li className="rounded-lg border border-stone-300 bg-white/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <strong>{t("3. 收生性別核對", "3. 收生性别核对")}</strong>
                  <RuleBadge level={sexConflict ? "conflict" : "ok"} locale={locale} />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed">
                  {sexConflict
                    ? t(
                        "所選學校性別與當前性別設定（或兩校之間男女校配搭）不匹配，請重新核對孩子性別與校方收生對象。",
                        "所选学校性别与当前性别设定（或两校之间男女校配搭）不匹配，请重新核对孩子性别与校方收生对象。",
                      )
                    : t(
                        "收生性別互相兼容。",
                        "收生性别互相兼容。",
                      )}
                </p>
              </li>

              <li className="rounded-lg border border-stone-300 bg-white/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <strong>{t("4. 跨區通勤與志願次序", "4. 跨区通勤与志愿次序")}</strong>
                  <RuleBadge
                    level={c1 && c2 && c1.districtSlug !== c2.districtSlug ? "warn" : "ok"}
                    locale={locale}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed">
                  {c1 && c2
                    ? c1.districtSlug !== c2.districtSlug
                      ? t(
                          `兩校分屬「${c1.district}」及「${c2.district}」。自行分配不受校網限制，但中一每天早出門，建議實測兩校早高峰車程與時間表。`,
                          `两校分属「${c1.district}」及「${c2.district}」。自行分配不受校网限制，但中一每天早出门，建议实测两校早高峰车程与时间表。`,
                        )
                      : t(
                          `兩校同屬${c1.district}。如兩校皆重視同一批課外或學術條件，再對比面試比重是否互補。`,
                          `两校同属${c1.district}。如两校皆重视同一批课外或学术条件，再对比面试比重是否互补。`,
                        )
                    : t(
                        "可再選入第二所中學，並排比較授課語言與公開試紀錄。",
                        "可再选入第二所中学，并排比较授课语言与公开试纪录。",
                      )}
                </p>
              </li>
            </ul>

            {/* Side-by-side comparison table when 2 schools selected */}
            {c1 && c2 && (
              <div className="overflow-x-auto pt-2">
                <table className="w-full border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b-2 border-stone-400 text-left">
                      <th className="w-1/5 py-2 pr-2">{t("對照項目", "对照项目")}</th>
                      <th className="w-2/5 py-2 px-2">{c1.name}</th>
                      <th className="w-2/5 py-2 pl-2">{c2.name}</th>
                    </tr>
                  </thead>
                  <tbody className="align-top">
                    <tr className="border-b border-stone-200">
                      <th className="py-2 pr-2 text-left">{t("英文授課", "英文授课")}</th>
                      <td className="py-2 px-2">{c1.en || "-"}</td>
                      <td className="py-2 pl-2">{c2.en || "-"}</td>
                    </tr>
                    <tr className="border-b border-stone-200">
                      <th className="py-2 pr-2 text-left">{t("按班別／組別", "按班别／组别")}</th>
                      <td className="py-2 px-2">{c1.mix || "-"}</td>
                      <td className="py-2 pl-2">{c2.mix || "-"}</td>
                    </tr>
                    <tr className="border-b border-stone-200">
                      <th className="py-2 pr-2 text-left">{t("DSE與升學實證", "DSE与升学实证")}</th>
                      {[c1, c2].map((s, idx) => (
                        <td key={s.id} className={idx === 0 ? "py-2 px-2" : "py-2 pl-2"}>
                          {s.exam ? (
                            <div className="space-y-1">
                              <p className="font-semibold">
                                {s.outcomeScope} · {s.exam.cohort}
                              </p>
                              {s.exam.results.map((r, i) => (
                                <p key={i}>{r}</p>
                              ))}
                              <div className="flex flex-wrap gap-2 pt-1">
                                {s.exam.refs.map(([u, l]) => (
                                  <a key={u + l} className={link} href={u}>
                                    {l}
                                  </a>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <p className="text-[var(--p-secondary)]">
                              {s.outcomeGapNote || t("尚待補證", "尚待补证")}
                            </p>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
                <p className="mt-2 text-xs text-[var(--p-secondary)]">
                  {t(
                    "各校公開試統計的屆別、考生分母及「獲錄／實際入讀」口徑不同，只供逐校核讀，不能直接換算成個人錄取率。",
                    "各校公开试统计的届别、考生分母及「获录／实际入读」口径不同，只供逐校核读，不能直接换算成个人录取率。",
                  )}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Filter & 439 Secondary School Directory */}
      <section id="directory" className="space-y-4">
        <h2 className="font-serif text-2xl font-bold">
          {t("全港 439 所中學篩選與配對列表", "全港 439 所中学筛选与配对列表")}
        </h2>
        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <label className="sm:col-span-2">
            {t("校名或地區", "校名或地区")}
            <input
              type="search"
              value={q}
              onChange={(e) => {
                ensureAllSchools();
                setQ(e.target.value);
                setVisibleCount(24);
              }}
              className={control}
              placeholder={t("例如 皇仁、喇沙、林護、九龍城", "例如 皇仁、喇沙、林护、九龙城")}
            />
          </label>
          <label>
            {t("孩子性別", "孩子性别")}
            <select
              value={studentSex}
              onChange={(e) => {
                ensureAllSchools();
                setStudentSex(e.target.value as StudentSex);
                setVisibleCount(24);
              }}
              className={control}
            >
              <option value="all">{t("全部（男女／男／女校）", "全部（男女／男／女校）")}</option>
              <option value="男">{t("適合男生（男校＋男女校）", "适合男生（男校＋男女校）")}</option>
              <option value="女">{t("適合女生（女校＋男女校）", "适合女生（女校＋男女校）")}</option>
            </select>
          </label>
          <label>
            {t("學校地區（18區）", "学校地区（18区）")}
            <select
              value={districtSlug}
              onChange={(e) => {
                ensureAllSchools();
                setDistrictSlug(e.target.value);
                setVisibleCount(24);
              }}
              className={control}
            >
              <option value="all">{t("全部 18 區", "全部 18 区")}</option>
              {districts.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("自行分配資格", "自行分配资格")}
            <select
              value={dpFilter}
              onChange={(e) => {
                ensureAllSchools();
                setDpFilter(e.target.value as DpFilter);
                setVisibleCount(24);
              }}
              className={control}
            >
              <option value="all">{t("全部 439 所", "全部 439 所")}</option>
              <option value="dp">{t("接受自行分配申請（392所）", "接受自行分配申请（392所）")}</option>
              <option value="non-dp">{t("非派位直資及校本（47所）", "非派位直资及校本（47所）")}</option>
            </select>
          </label>
          <label>
            {t("資助類別", "资助类别")}
            <select
              value={kindFilter}
              onChange={(e) => {
                ensureAllSchools();
                setKindFilter(e.target.value);
                setVisibleCount(24);
              }}
              className={control}
            >
              <option value="all">{t("全部類別", "全部类别")}</option>
              <option value={t("官立", "官立")}>{t("官立", "官立")}</option>
              <option value={t("資助", "资助")}>{t("資助", "资助")}</option>
              <option value={t("直資", "直资")}>{t("直資", "直资")}</option>
              <option value={t("按位津貼", "按位津贴")}>{t("按位津貼", "按位津贴")}</option>
            </select>
          </label>
          <label>
            {t("初中數學授課語言", "初中数学授课语言")}
            <select
              value={langFilter}
              onChange={(e) => {
                ensureAllSchools();
                setLangFilter(e.target.value as LangFilter);
                setVisibleCount(24);
              }}
              className={control}
            >
              <option value="all">{t("全部語言安排", "全部语言安排")}</option>
              <option value="mathEn">{t("數學列於英文授課欄", "数学列于英文授课栏")}</option>
              <option value="mathMix">{t("數學按班別／組別安排", "数学按班别／组别安排")}</option>
            </select>
          </label>
          <label>
            {t("實證與指南篩選", "实证与指南筛选")}
            <select
              value={evidenceFilter}
              onChange={(e) => {
                ensureAllSchools();
                setEvidenceFilter(e.target.value as EvidenceFilter);
                setVisibleCount(24);
              }}
              className={control}
            >
              <option value="all">{t("全部學校", "全部学校")}</option>
              <option value="degree">{t("有近兩屆學士入讀（82所）", "有近两届学士入读（82所）")}</option>
              <option value="guide">{t("有 2027 面試指南（40所）", "有 2027 面试指南（40所）")}</option>
              <option value="interview">{t("已錄 2027 面試日（14所/16場）", "已录 2027 面试日（14所/16场）")}</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span role="status" className="font-medium">
            {t("符合條件", "符合条件")}{" "}
            {!allSchools && !hasActiveFilter ? totalSchools : filtered.length} / {totalSchools}{" "}
            {t("所中學", "所中学")}
            {loadingAll ? ` · ${t("載入完整名單中…", "载入完整名单中…")}` : ""}
          </span>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setStudentSex("all");
              setDistrictSlug("all");
              setDpFilter("all");
              setKindFilter("all");
              setLangFilter("all");
              setEvidenceFilter("all");
              setVisibleCount(24);
            }}
            className={`${link} cursor-pointer p-1.5`}
          >
            {t("重設條件", "重设条件")}
          </button>
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-xl border border-stone-300 p-4 text-sm">
            {t("沒有相符中學，請嘗試放寬地區或語言篩選條件。", "没有相符中学，请尝试放宽地区或语言筛选条件。")}
          </p>
        ) : (
          <>
            <ul className="grid gap-3 md:grid-cols-2">
              {shown.map((s) => {
                const is1 = choice1Id === s.id;
                const is2 = choice2Id === s.id;
                return (
                  <li
                    key={s.id}
                    className={
                      "rounded-xl border p-4 text-sm " +
                      (is1 || is2
                        ? "border-[var(--p-purple)] bg-purple-50/40"
                        : "border-stone-300 bg-[var(--p-card)]")
                    }
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[var(--p-secondary)]">
                      <span>
                        {s.district} · {s.kind} · {s.sex}
                        {s.classes ? ` · ${t("中一", "中一")}${s.classes}${t("班", "班")}` : ""}
                      </span>
                      <span className="font-semibold">
                        {s.isParticipatingDp
                          ? t("自行分配", "自行分配")
                          : t("非派位／校本", "非派位／校本")}
                      </span>
                    </div>
                    <h3 className="mt-1 font-serif text-lg font-bold">{s.name}</h3>
                    {s.interviews.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {s.interviews.map((iv) => (
                          <span
                            key={iv.date + iv.what}
                            className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900"
                          >
                            {iv.date} {iv.what}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="mt-2 text-xs">
                      <b>{t("英文授課：", "英文授课：")}</b>
                      {s.en || "-"}
                    </p>
                    {s.mix && s.mix !== "-" && (
                      <p className="mt-1 text-xs text-[var(--p-secondary)]">
                        <b>{t("按班／組：", "按班／组：")}</b>
                        {s.mix}
                      </p>
                    )}
                    {s.exam ? (
                      <p className="mt-2 text-xs">
                        <b>
                          {s.outcomeScope}（{s.exam.cohort}）：
                        </b>
                        {s.exam.results[0]}
                      </p>
                    ) : (
                      <p className="mt-2 text-xs text-[var(--p-secondary)]">
                        {s.outcomeGapNote || t("公開試及去向待核", "公开试及去向待核")}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSlot(1, s.id)}
                        className={
                          "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold " +
                          (is1
                            ? "border-[#503683] bg-[#503683] text-white"
                            : "border-stone-400 hover:bg-stone-100")
                        }
                      >
                        {is1 ? t("✓ 已設志願一", "✓ 已设志愿一") : t("設為志願一", "设为志愿一")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlot(2, s.id)}
                        className={
                          "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold " +
                          (is2
                            ? "border-[#117364] bg-[#117364] text-white"
                            : "border-stone-400 hover:bg-stone-100")
                        }
                      >
                        {is2 ? t("✓ 已設志願二", "✓ 已设志愿二") : t("設為志願二", "设为志愿二")}
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                      {s.interviewGuide && (
                        <a className={link} href={href(`/blog/${s.interviewGuide}`)}>
                          {t("2027 面試指南", "2027 面试指南")}
                        </a>
                      )}
                      {s.report && (
                        <a className={link} href={href(`/reports/${s.report}`)}>
                          {t("深度報告", "深度报告")}
                        </a>
                      )}
                      <a
                        className={link}
                        href={href(`/lists/${s.districtSlug}-secondary-dse-english#s${s.id}`)}
                      >
                        {t("成績與分母", "成绩与分母")}
                      </a>
                      <a
                        className={link}
                        href={href(`/schools/secondary/${s.slug}`)}
                      >
                        {t("學校名錄", "学校名录")}
                      </a>
                      <a
                        className={link}
                        href={`https://www.chsc.hk/ssp2026/sch_detail.php?lang_id=2&sch_id=${s.id}`}
                      >
                        {t("中學概覽", "中学概览")}
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>

            {(filtered.length > shown.length || (!allSchools && !hasActiveFilter && totalSchools > shown.length)) && (
              <div className="flex flex-wrap gap-3 pt-2 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    ensureAllSchools();
                    setVisibleCount((n) => n + 30);
                  }}
                  className="cursor-pointer rounded-lg border border-stone-400 px-4 py-2 font-semibold hover:bg-stone-100"
                >
                  {t("顯示更多（再載入 30 所）", "显示更多（再载入 30 所）")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    ensureAllSchools();
                    setVisibleCount(totalSchools);
                  }}
                  className={`${link} cursor-pointer px-2 py-2`}
                >
                  {t(
                    `展開全部 ${!allSchools && !hasActiveFilter ? totalSchools : filtered.length} 所`,
                    `展开全部 ${!allSchools && !hasActiveFilter ? totalSchools : filtered.length} 所`,
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

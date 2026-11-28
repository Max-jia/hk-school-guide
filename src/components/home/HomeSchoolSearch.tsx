"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { findHomeSchools, indexHomeSchools, type HomeSchool } from "@/lib/home-school-search";
import { L, localeHref, type Locale } from "@/lib/i18n";
import { schoolDecisionForProfile } from "@/lib/school-decision-facts";
import styles from "./school-finder.module.css";

const stageNames = { kindergarten: "幼稚园", primary: "小学", secondary: "中学" };

export default function HomeSchoolSearch({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState("");
  const [schools, setSchools] = useState<HomeSchool[] | null>(null);
  const [failure, setFailure] = useState(false);
  const [retry, setRetry] = useState(0);
  const [active, setActive] = useState(false);
  const [limit, setLimit] = useState(6);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const load = active || !!query;
  useEffect(() => {
    if (!load || schools) return;
    const controller = new AbortController();
    fetch("/api/home-school-index", { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error("index");
      setSchools(await response.json());
    }).catch(() => { if (!controller.signal.aborted) setFailure(true); });
    return () => controller.abort();
  }, [load, schools, retry]);
  const index = useMemo(() => indexHomeSchools(schools || []), [schools]);
  const results = useMemo(() => findHomeSchools(index, query), [index, query]);
  const show = active && !!query.trim();
  const focusFirst = () => list.current?.querySelector<HTMLAnchorElement>("a")?.focus();
  const t = (text: string) => L(text, locale);
  return <div className={styles.searchArea} onKeyDown={e => {
    if (e.key === "Escape") { input.current?.focus(); setActive(false); }
  }}>
    <form className={styles.form} role="search" onSubmit={e => {
      e.preventDefault();
      setActive(true);
      if (show && results.length) focusFirst(); else input.current?.focus();
    }}>
      <label htmlFor={id} className="sr-only">{t("搜索香港学校")}</label>
      <input id={id} ref={input} type="search" value={query} autoComplete="off" maxLength={120}
        placeholder={t("例如：喇沙小学、41网")}
        onFocus={() => setActive(true)} onChange={e => {setQuery(e.target.value); setActive(true); setLimit(6);}}
        onKeyDown={e => {if (e.key === "ArrowDown" && show && results.length) {e.preventDefault(); focusFirst();}}}/>
      <button type="submit">{t("搜学校")}</button>
    </form>
    {show && <div className={styles.results} ref={list}>
      <p role="status" className={styles.status}>{failure ? t("暂时无法载入学校资料。") :
        !schools ? t("正在载入学校名录…") : results.length ? t(`找到 ${results.length} 项`) : t("未找到匹配学校。可换用校名中的两个字或英文名。")}</p>
      {failure && <button type="button" onClick={() => {setFailure(false);setRetry(retry+1);}}>{t("重新载入")}</button>}
      <ul>{results.slice(0,limit).map(school => {
        const profile = school.profile ? `/schools/${school.stage}/${school.profile}` : undefined;
        const report = school.report ? `/reports/${school.report}` : undefined;
        const campus = schoolDecisionForProfile(profile)?.campus ??
          (school.stage === "kindergarten" && school.profile?.endsWith("-564524") ? "嘉林邊道四至五樓 · 全日兩歲組及 K1–K3" : undefined);
        const location = campus || school.address;
        const context = [stageNames[school.stage], school.district, school.net && school.net+t("网"), school.gender].filter(Boolean).join(" · ");
        return <li key={profile || report}><a className={styles.school} href={localeHref((profile || report)!,locale)}>
          <strong>{t(school.name)}</strong><small>{t(context)}</small>
          {location && <small>{t(location)}</small>}</a>
          {report && profile && <a className={styles.report} href={localeHref(report,locale)} aria-label={t(school.name+"深度报告")}>{t("查看报告")} ↗</a>}
        </li>;
      })}</ul>
      {results.length > limit && <button type="button" className={styles.more} onClick={()=>setLimit(limit+12)}>{t("查看更多学校")} ↓</button>}
    </div>}
  </div>;
}

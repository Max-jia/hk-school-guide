"use client";

import { useState } from "react";
import { L, type Locale } from "@/lib/i18n";
import { incomeAssessment, monthlyRemission, type FeeStage } from "@/lib/kg-fee-remission";

const field = "mt-1 block min-h-11 w-full rounded-md border border-stone-400 bg-white px-3 text-stone-900";
const money = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
function amount(input: string) {
  return input.trim() && Number.isFinite(Number(input)) && Number(input) >= 0 ? Number(input) : null;
}

export default function KindergartenSubsidyCalculator({ locale }: { locale: Locale }) {
  const t = (s: string) => L(s, locale);
  const [stage, setStage] = useState<FeeStage | "">("");
  const [mode, setMode] = useState("");
  const [income, setIncome] = useState("");
  const [members, setMembers] = useState("");
  const [single, setSingle] = useState(false);
  const [fee, setFee] = useState("");
  const [meal, setMeal] = useState("");
  const [months, setMonths] = useState("");
  const eligibleStage = stage === "k1-half" || stage === "k1-full" || stage === "pn-full";
  const isPn = stage === "pn-full";
  const annual = amount(income), count = Number(members);
  const assessment = annual !== null && Number.isInteger(count) && count >= 2 ? incomeAssessment(annual, count, single) : null;
  const rate = mode === "afi" ? assessment?.rate : mode ? Number(mode) : undefined;
  const feeValue = amount(fee), mealValue = stage === "k1-full" ? amount(meal) : 0;
  const term = isPn ? 1 : Number(months);
  const ready = eligibleStage && rate !== undefined && feeValue !== null && mealValue !== null && Number.isInteger(term) && term >= 1 && term <= 12;
  const result = ready ? monthlyRemission(stage, rate, feeValue, term, mealValue) : null;
  const amountField = (label: string, value: string, setter: (v: string) => void, min = 0, max?: number) => <label className="block">{t(label)}
    <input type="number" inputMode="numeric" min={min} max={max} className={field} value={value} onChange={e => setter(e.target.value)} /></label>;
  return <section aria-label={t("學費減免試算")} className="space-y-4 rounded-lg border border-stone-300 p-5">
    <label className="block font-semibold">{t("孩子讀哪種班？")}<select value={stage} className={field} onChange={e => {
      setStage(e.target.value as FeeStage); setFee(""); setMeal(""); setMonths("");
    }}>
      <option value="">{t("請選班制")}</option>
      <option value="k1-half">{t("參加教育計劃的本地課程 · 半日 K1")}</option>
      <option value="k1-full">{t("參加教育計劃的本地課程 · 全日 K1")}</option>
      <option value="pn-full">{t("註冊幼兒中心 · 2至3歲全日 N 班")}</option>
      <option value="pn-half">{t("幼兒中心 · 半日 N 班")}</option>
      <option value="other">{t("沒有參加教育計劃的 K1 課程")}</option>
    </select></label>
    {stage && !eligibleStage && <p role="status">{t(stage === "pn-half" ? "半日 N 班不符合這項學費減免，做預算時請預留全額月費。" : "入讀這類 K1 課程不符合本計劃的減免條件，請按校方收費做預算。")}</p>}
    {eligibleStage && <>
      <p>{t(isPn ? "以下按家庭通過入息及同一評估期的「社會需要」審查試算。請填中心確認的實際應繳月費，連膳費。" : "適用於符合居留條件、在2023年12月31日或之前出生、入讀參加計劃的非牟利幼稚園本地課程的 K1 學童。")}</p>
      <label className="block">{t("家庭減免幅度")}<select className={field} value={mode} onChange={e=>setMode(e.target.value)}>
        <option value="">{t("請選擇")}</option><option value="afi">{t("未知，按家庭收入估算")}</option>
        {[100,75,50,0].map(v=><option key={v} value={v}>{v}%</option>)}
      </select></label>
      {mode === "afi" && <div className="space-y-3">
        {amountField("2025年4月至2026年3月家庭全年應評收入（港元）", income, setIncome)}
        <p className="text-sm">{t("包括申請人及配偶收入、同住未婚子女收入的三成及適用的親友津助。如有必要醫療開支，只扣學資處接納的數額。")}</p>
        {amountField("按學資處定義計算的家庭成員總數（包括孩子）", members, setMembers, 2)}
        <label className="flex items-center gap-2"><input type="checkbox" checked={single} onChange={e=>setSingle(e.target.checked)} />{t("單親家庭")}</label>
        {assessment && <p>{t("調整後家庭收入約")} {money(assessment.afi)}，{t("估計幅度")} {assessment.rate}%{t("。接近分界請以審批結果為準。")}</p>}
      </div>}
      {amountField(isPn ? "每月實際應繳學費連膳費（港元）" : "扣政府資助後的全年淨學費（港元，免費填 0）", fee, setFee)}
      {!isPn && amountField("全學年上課月數（1至12）", months, setMonths, 1, 12)}
      {stage === "k1-full" && amountField("每月另繳膳費（港元，沒有填 0）", meal, setMeal)}
      <div className="space-y-1 rounded-md bg-stone-100 p-4 text-stone-900" role="status">
        {result ? <><strong className="text-xl">{t("每月家庭約付")} {money(result.payment)}</strong>
          <p>{t(isPn ? "每月學費連膳費約減" : "每月學費約減")} {money(result.tuition)}{stage === "k1-full" && <>，{t("另減膳費")} {money(result.meal)}</>}</p>
          {!isPn && <p>{t("若符合就學開支津貼資格，全年另計")} {money(result.grant)}。</p>}
          <small>{t("按整港元顯示，只計上述收費。實際金額按學資處審批。")}</small>
        </> : t("選好幅度並填妥金額後，這裏會顯示每月減免和自付額。")}
      </div>
    </>}
  </section>;
}

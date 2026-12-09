// 2026/27 SFO KCFR assessment.php and amount.php. PN covers the 2–3 age group.
export function incomeAssessment(income: number, members: number, single: boolean) {
  const adjustedSize = members + (single && (members === 2 || members === 3) ? 1 : 0);
  const afi = income / (adjustedSize + 1);
  const fullLimit = adjustedSize === 3 ? 56044 : adjustedSize === 4 ? 51561 : 46292;
  const rate = afi <= fullLimit ? 100 : afi <= 56707 ? 75 : afi <= 89515 ? 50 : 0;
  return { afi, rate };
}

export type FeeStage = "k1-half" | "k1-full" | "pn-full" | "pn-half" | "other";
export function monthlyRemission(stage: "pn-full" | "k1-full" | "k1-half", rate: number, fee: number, months: number, meal: number) {
  if (stage === "pn-full") {
    const aid = Math.min(fee, 8385) * rate / 100;
    return { tuition: aid, meal: 0, payment: fee - aid, grant: 0 };
  }
  const full = stage === "k1-full";
  const tuition = Math.min(fee, full ? 30540 : 11750) * rate / 100 / months;
  const mealAid = full ? Math.min(meal, 639) * rate / 100 : 0;
  return {
    tuition, meal: mealAid, payment: fee / months + (full ? meal : 0) - tuition - mealAid,
    grant: rate === 100 ? 4650 : rate === 75 ? 3488 : rate === 50 ? 2325 : 0,
  };
}

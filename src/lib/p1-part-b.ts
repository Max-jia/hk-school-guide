import history from "@/content/p1-allocation-history.json";

export type PartBYear = "2024" | "2025";
export function partB(year: PartBYear) {
  return history.netResultsByYear[year].map(
    ({ net, homeNetTop3: top, homeNet4to10: mid, homeNetBeyond10: late }) => {
      const total = top + mid + late;
      return {
        net,
        top,
        mid,
        late,
        total,
        topRate: (100 * top) / total,
        lateRate: (100 * late) / total,
      };
    },
  );
}
export const partBYears = { "2024": partB("2024"), "2025": partB("2025") };
export function summarize(year: PartBYear) {
  const rows = partBYears[year];
  const sum = (k: "top" | "mid" | "late" | "total") =>
    rows.reduce((n, x) => n + x[k], 0);
  return {
    top: sum("top"),
    mid: sum("mid"),
    late: sum("late"),
    total: sum("total"),
  };
}
export const partBSources = history.meta.sources.filter(
  (s) => s.year === 2024 || s.year === 2025,
);

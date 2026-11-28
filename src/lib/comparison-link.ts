export type ComparisonStage = "primary" | "kindergarten";

export function comparisonHref(stage: ComparisonStage, ids: string[]) {
  const query = new URLSearchParams({ stage });
  if (ids.length) query.set("schools", ids.slice(0, 3).join(","));
  return "/compare?" + query.toString();
}

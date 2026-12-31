const sectionSuffix: Record<string, string> = {
  本地部: "-local",
  國際部: "-international",
  英文小學部: "-english",
  國際小學部: "-international",
};

export function feeAnchor(row: {id:string; unit:string}) {
  return `fee-${row.id}${sectionSuffix[row.unit] ?? ""}`;
}

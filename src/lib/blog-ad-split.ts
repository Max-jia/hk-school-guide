/**
 * 在不破坏 DOM 嵌套结构的前提下，将博客 HTML 正文切分为上下两段用于插入中插广告位。
 * 短文或嵌套结构无法安全切分时返回 null（只保留文末广告位）。
 */
export function splitBlogHtmlForMidAd(
  html: string,
): { before: string; after: string } | null {
  if (!html || html.length < 700) return null;

  // 规则 1：若正文使用 <section> 分块，仅在顶层第一个 </section> 后切分。
  if (/<section\b/i.test(html)) {
    const closeTag = "</section>";
    const lower = html.toLowerCase();
    const firstCloseIdx = lower.indexOf(closeTag);
    if (firstCloseIdx === -1) return null;
    const splitPos = firstCloseIdx + closeTag.length;
    const before = html.slice(0, splitPos);
    const after = html.slice(splitPos);
    if (before.length < 300 || after.length < 300) return null;
    const openCount = (before.match(/<section\b/gi) || []).length;
    const closeCount = (before.match(/<\/section>/gi) || []).length;
    if (openCount !== closeCount) return null;
    return { before, after };
  }

  // 规则 2：若无 <section>，在第 2 个 <h2> 前切分（避免紧贴开头出现广告）。
  const h2Matches = [...html.matchAll(/<h2\b/gi)];
  if (h2Matches.length < 2) return null;
  const splitPos = h2Matches[1].index ?? -1;
  if (splitPos <= 0) return null;
  const before = html.slice(0, splitPos);
  const after = html.slice(splitPos);
  if (before.length < 300 || after.length < 300) return null;
  return { before, after };
}

const origin = "https://hkschool.guide";
const endpoint = "https://www.bing.com/indexnow";

function productionUrl(path) {
  const url = new URL(path, origin);
  if (url.origin !== origin || url.username || url.password || url.search || url.hash) {
    throw new Error(`Expected a canonical production path, received ${path}`);
  }
  return url.href;
}

export async function submitIndexNow(paths, { key, preview = false, request = fetch } = {}) {
  if (!paths.length) throw new Error("Pass the public URLs changed by this release.");
  const urls = [...new Set(paths.map(productionUrl))];
  if (urls.length > 10_000) throw new Error("IndexNow accepts up to 10,000 URLs per request.");

  const sitemap = await request(`${origin}/sitemap.xml`, {
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
  });
  if (!sitemap.ok) throw new Error(`Production sitemap returned ${sitemap.status}.`);
  const xml = await sitemap.text();
  const extractLocs = (doc) =>
    [...doc.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => new URL(match[1]).href);

  let indexableUrls;
  if (xml.includes("<sitemapindex")) {
    const childUrls = extractLocs(xml);
    const childLists = await Promise.all(
      childUrls.map(async (childUrl) => {
        const res = await request(childUrl, {
          redirect: "error",
          signal: AbortSignal.timeout(20_000),
        });
        if (!res.ok) throw new Error(`Child sitemap ${childUrl} returned ${res.status}.`);
        return extractLocs(await res.text());
      }),
    );
    indexableUrls = childLists.flat();
  } else {
    indexableUrls = extractLocs(xml);
  }
  const indexable = new Set(indexableUrls);
  const missing = urls.filter(url => !indexable.has(url));
  if (missing.length) throw new Error(`Missing from production sitemap: ${missing.join(", ")}`);
  if (preview) return { urls, status: "dry-run" };

  if (!key || !/^[A-Za-z0-9-]{8,128}$/.test(key)) {
    throw new Error("Set INDEXNOW_KEY to the key configured in the production build.");
  }
  const keyFile = await request(`${origin}/${key}.txt`, {
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
  });
  if (!keyFile.ok || (await keyFile.text()).trim() !== key) {
    throw new Error("Production verification file is missing or differs from the configured key.");
  }

  const response = await request(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(origin).hostname, key, urlList: urls }),
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
  });
  if (response.status !== 200 && response.status !== 202) {
    throw new Error(`IndexNow returned HTTP ${response.status}. Check the key and URLs or retry later.`);
  }
  return { urls, httpStatus: response.status, status: response.status === 200 ? "received" : "received-key-pending" };
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const preview = args.includes("--dry-run");
  const paths = args.filter(arg => arg !== "--dry-run");
  try {
    const result = await submitIndexNow(paths, { key: process.env.INDEXNOW_KEY, preview });
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

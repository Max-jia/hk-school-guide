import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";

const FONT_FAMILY_BY_LOCALE = {
  tc: "Noto Sans HK",
  sc: "Noto Sans SC",
  en: "Noto Sans",
} as const;

type OgLocale = keyof typeof FONT_FAMILY_BY_LOCALE;

async function loadSubsetFont(family: string, text: string): Promise<ArrayBuffer | null> {
  const chars = [...new Set(Array.from(text))].join("");
  if (!chars) return null;
  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@700&text=${encodeURIComponent(chars)}`;
  try {
    const cssRes = await fetch(cssUrl, {
      headers: {
        // Legacy Safari UA prompts Google Fonts CSS API to return .ttf font URLs required by Satori.
        "User-Agent":
          "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1",
      },
      signal: AbortSignal.timeout(4500),
    });
    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const match = css.match(/src:\s*url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/);
    if (!match?.[1]) return null;
    const fontRes = await fetch(match[1], { signal: AbortSignal.timeout(4500) });
    if (!fontRes.ok) return null;
    return await fontRes.arrayBuffer();
  } catch {
    return null;
  }
}

function fallbackPngResponse() {
  const filePath = path.join(process.cwd(), "public/og-home.png");
  const buf = fs.readFileSync(filePath);
  return new Response(buf, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawLocale = searchParams.get("locale");
  const locale: OgLocale = rawLocale === "sc" || rawLocale === "en" ? rawLocale : "tc";

  const brandName =
    locale === "en"
      ? "HK School Guide · hkschool.guide"
      : locale === "sc"
        ? "港学荟 · hkschool.guide"
        : "港學薈 · hkschool.guide";

  const defaultBadge =
    locale === "en"
      ? "HONG KONG OFFICIAL SCHOOL DATA"
      : locale === "sc"
        ? "香港学校公开资料核对"
        : "香港學校公開資料核對";

  const defaultMeta =
    locale === "en"
      ? "EDB / CHSC Primary Records · Zero Unofficial Band Labels"
      : locale === "sc"
        ? "香港教育局公开数据核对 · 零商业买榜"
        : "香港教育局公開資料核對 · 零商業買榜";

  const title = (searchParams.get("title") ?? brandName).trim().slice(0, 64) || brandName;
  const badge = (searchParams.get("badge") ?? defaultBadge).trim().slice(0, 36);
  const sub = (searchParams.get("sub") ?? "").trim().slice(0, 96);
  const meta = (searchParams.get("meta") ?? defaultMeta).trim().slice(0, 56);

  const fontFamily = FONT_FAMILY_BY_LOCALE[locale];
  const combinedText = `${brandName}${title}${badge}${sub}${meta}`;
  const fontBuffer = await loadSubsetFont(fontFamily, combinedText);
  if (!fontBuffer) {
    return fallbackPngResponse();
  }

  const titleFontSize = title.length <= 16 ? 60 : title.length <= 30 ? 48 : 40;

  const cardElement = (
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        backgroundColor: "#FAF8F5",
        color: "#1B1917",
        fontFamily: `"${fontFamily}", sans-serif`,
        position: "relative",
      }}
    >
      {/* Left brand accent stripe */}
      <div
        style={{
          width: "18px",
          height: "630px",
          display: "flex",
          backgroundColor: "#503683",
        }}
      />

      {/* Main content canvas */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "54px 64px 48px 58px",
        }}
      >
        {/* Top row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#E8F1EB",
              color: "#155A4F",
              borderRadius: "999px",
              padding: "10px 24px",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            {badge}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              color: "#57534E",
              fontWeight: 700,
            }}
          >
            hkschool.guide
          </div>
        </div>

        {/* Center headline & subtitle */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            marginTop: "12px",
            marginBottom: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: `${titleFontSize}px`,
              lineHeight: 1.2,
              fontWeight: 700,
              color: "#1B1917",
            }}
          >
            {title}
          </div>
          {sub ? (
            <div
              style={{
                display: "flex",
                fontSize: "27px",
                lineHeight: 1.45,
                color: "#44403C",
                fontWeight: 700,
              }}
            >
              {sub}
            </div>
          ) : null}
        </div>

        {/* Footer bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #E7E5E4",
            paddingTop: "22px",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "24px",
              fontWeight: 700,
              color: "#503683",
            }}
          >
            {brandName}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "20px",
              color: "#57534E",
              fontWeight: 700,
            }}
          >
            {meta}
          </div>
        </div>
      </div>
    </div>
  );

  try {
    const img = new ImageResponse(cardElement, {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: fontFamily,
          data: fontBuffer,
          style: "normal",
          weight: 700,
        },
      ],
    });

    const bytes = await img.arrayBuffer();
    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
      },
    });
  } catch {
    return fallbackPngResponse();
  }
}

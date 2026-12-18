import { createHmac } from "node:crypto";

const ALLOWED_STAGES = new Set(["pn_kg", "primary", "secondary", "new_arrivals"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function jsonError(status: number, code: string) {
  return Response.json({ ok: false, code }, { status });
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      if (new URL(req.url).origin !== origin) return jsonError(403, "forbidden_origin");
    } catch {
      return jsonError(403, "forbidden_origin");
    }
  }
  if (req.headers.get("content-type")?.split(";")[0]?.trim() !== "application/json") {
    return jsonError(415, "unsupported_media_type");
  }
  const sizeHeader = req.headers.get("content-length");
  if (sizeHeader && Number(sizeHeader) > 2048) {
    return jsonError(413, "payload_too_large");
  }

  const rawText = await req.text().catch(() => "");
  if (!rawText || rawText.length > 2048) return jsonError(400, "invalid_payload");

  let data: Record<string, unknown> | null = null;
  try {
    const parsed = JSON.parse(rawText);
    if (parsed && typeof parsed === "object") data = parsed as Record<string, unknown>;
  } catch {
    return jsonError(400, "invalid_json");
  }
  if (!data) return jsonError(400, "invalid_payload");

  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const stage = typeof data.stage === "string" ? data.stage.trim() : "";
  const locale = data.locale === "sc" ? "sc" : "tc";
  const rawEntryPage = typeof data.entryPage === "string" ? data.entryPage.trim() : "/";
  const entryPage = rawEntryPage.startsWith("/") ? rawEntryPage.slice(0, 120) : "/";

  if (
    email.length < 5 ||
    email.length > 160 ||
    !EMAIL_RE.test(email) ||
    /[\u0000-\u001f\u007f]/.test(email) ||
    !ALLOWED_STAGES.has(stage)
  ) {
    return jsonError(400, "invalid_fields");
  }

  const endpoint = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!endpoint || !token) {
    return jsonError(503, "storage_unavailable");
  }

  const ip = (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  const ipHash = createHmac("sha256", token).update(ip).digest("hex");
  const emailHash = createHmac("sha256", token).update(email).digest("hex");

  async function command(args: (string | number)[]) {
    const res = await fetch(endpoint!, {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error("storage");
    const reply = await res.json();
    if (reply.error) throw new Error("storage");
    return reply.result;
  }

  try {
    if ((await command(["SET", `alerts:limit:${ipHash}`, 1, "EX", 60, "NX"])) !== "OK") {
      return jsonError(429, "rate_limited");
    }
    const payload = {
      email,
      stage,
      locale,
      entryPage,
      subscribedAt: new Date().toISOString(),
    };
    const saved = await command(["SET", `alerts:sub:${emailHash}`, JSON.stringify(payload)]);
    if (saved !== "OK") return jsonError(503, "storage_unavailable");
    await command(["SADD", "alerts:index", emailHash]);
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return jsonError(503, "storage_unavailable");
  }
}

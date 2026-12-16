import { createHmac, randomUUID } from "node:crypto";
import meta from "@/content/report-meta.json";
import { reportGradeScope } from "@/lib/public-school-report";

const schools = new Set([...meta.PS_REPORTS, ...meta.KG_REPORTS, ...meta.SS_REPORTS].map((r) => r.c));
const fail = (status: number) => Response.json({ ok: false }, { status });

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && new URL(req.url).origin !== origin) return fail(403);
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json") return fail(415);
  const size = Number(req.headers.get("content-length"));
  if (!size || size > 4096) return fail(413);
  const data = await req.json().catch(() => null);
  if (
    !data ||
    typeof data.slug !== "string" ||
    !schools.has(data.slug) ||
    reportGradeScope(data.slug) !== "school"
  )
    return fail(400);
  const { slug, term, workload, english, recommend } = data;
  const note = typeof data.note === "string" ? data.note.trim() : "";
  const votes = [workload, english, recommend];
  if (
    !["2025/26", "2026/27", "2027/28"].includes(term) ||
    !votes.every((v) => Number.isInteger(v) && v >= 0 && v <= 5) ||
    (!note && !votes.some(Boolean)) ||
    note.length > 160 ||
    /@|https?:|www\.|\d(?:[\s-]*\d){6}|[\u0000-\u001f]/iu.test(note.normalize("NFKC"))
  )
    return fail(400);
  // Keep submissions separate from public Q&A. There is deliberately no public read endpoint.
  const endpoint = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!endpoint || !token) return fail(503);
  const ip = (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  const key = createHmac("sha256", token).update(ip).digest("hex");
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
    if ((await command(["SET", "parent:limit:" + key, 1, "EX", 60, "NX"])) !== "OK") return fail(429);
    const entry = { slug, term, workload, english, recommend, note, receivedAt: new Date().toISOString() };
    const saved = await command([
      "SET",
      "parent:pending:" + slug + ":" + randomUUID(),
      JSON.stringify(entry),
      "EX",
      90 * 86400,
    ]);
    if (saved !== "OK") return fail(503);
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return fail(503);
  }
}

export async function GET(_request: Request, { params }: RouteContext<"/indexnow-verification/[file]">) {
  const key = process.env.INDEXNOW_KEY;
  const { file } = await params;
  if (!key || !/^[A-Za-z0-9-]{8,128}$/.test(key) || file !== `${key}.txt`) {
    return new Response(null, { status: 404 });
  }
  return new Response(key, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

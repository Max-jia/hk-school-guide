import { getPartnerById, resolvePartnerDestination } from "@/lib/partners";

const BASE_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

export async function GET(
  request: Request,
  { params }: RouteContext<"/go/[partner]">,
) {
  const { partner: partnerId } = await params;
  const partner = getPartnerById(partnerId);
  if (!partner) {
    return new Response("Not Found", {
      status: 404,
      headers: BASE_HEADERS,
    });
  }

  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") === "sc" ? "sc" : "tc";
  const destination = resolvePartnerDestination(partner, locale);

  return new Response(null, {
    status: 302,
    headers: {
      ...BASE_HEADERS,
      Location: destination,
    },
  });
}

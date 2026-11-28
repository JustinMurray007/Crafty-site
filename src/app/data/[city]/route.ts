import { getCities, getCity, publicDataset } from "@/lib/content";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getCities().map((city) => ({ city: city.slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ city: string }> },
) {
  const { city: slug } = await params;
  const city = getCity(slug);

  if (!city) {
    return new Response(JSON.stringify({ error: "Unknown city" }), {
      status: 404,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  return new Response(JSON.stringify(publicDataset(city), null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `inline; filename="${city.slug}.json"`,
      "cache-control": "public, max-age=3600",
    },
  });
}

import { SITE_NAME, SITE_URL, getCities, getStories } from "@/lib/content";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function GET() {
  const items = getCities()
    .flatMap((city) =>
      getStories(city.slug).map((story) => ({ city: city.slug, story })),
    )
    .sort((a, b) => b.story.date.localeCompare(a.story.date));

  const body = items
    .map(({ city, story }) => {
      const url = `${SITE_URL}/${city}/stories/${story.slug}/`;
      const published = new Date(`${story.date}T09:00:00Z`).toUTCString();
      return `    <item>
      <title>${escapeXml(story.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${published}</pubDate>
      <description>${escapeXml(story.dek)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)} — field notes</title>
    <link>${SITE_URL}/</link>
    <description>Reported pieces and explainers on what building and repairing in San Diego actually takes.</description>
    <language>en-us</language>
    <docs>https://www.rssboard.org/rss-specification</docs>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${body}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}

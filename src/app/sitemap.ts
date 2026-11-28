import type { MetadataRoute } from "next";
import { SITE_URL, getBusinesses, getCities, getStories } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: new Date("2026-11-28"), priority: 1 },
  ];

  for (const city of getCities()) {
    const updated = new Date(`${city.updated}T00:00:00Z`);

    entries.push({
      url: `${SITE_URL}/${city.slug}/`,
      lastModified: updated,
      priority: 0.9,
    });

    for (const trade of city.trades) {
      entries.push({
        url: `${SITE_URL}/${city.slug}/${trade.slug}/`,
        lastModified: updated,
        priority: 0.8,
      });
    }

    for (const business of getBusinesses(city.slug)) {
      entries.push({
        url: `${SITE_URL}/${city.slug}/${business.slug}/`,
        lastModified: new Date(`${business.verification.checked}T00:00:00Z`),
        priority: 0.7,
      });
    }

    for (const story of getStories(city.slug)) {
      entries.push({
        url: `${SITE_URL}/${city.slug}/stories/${story.slug}/`,
        lastModified: new Date(`${story.date}T00:00:00Z`),
        priority: 0.6,
      });
    }
  }

  return entries;
}

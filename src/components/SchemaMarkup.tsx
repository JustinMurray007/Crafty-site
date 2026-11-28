import type { Business, City, StoryMeta, Trade } from "@/lib/content";
import { SITE_NAME, SITE_URL, getTradeName } from "@/lib/content";

type JsonLdObject = Record<string, unknown>;

/**
 * Injects structured data into the document. Server component — the JSON is
 * serialised at build time, so there is no runtime cost.
 */
export function SchemaMarkup({ data }: { data: JsonLdObject | JsonLdObject[] }) {
  const payload = Array.isArray(data)
    ? { "@context": "https://schema.org", "@graph": data }
    : { "@context": "https://schema.org", ...data };

  return (
    <script
      type="application/ld+json"
      // The payload is our own build-time content, not user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}

export function localBusinessSchema(business: Business, city: City): JsonLdObject {
  return {
    "@type": business.schemaType || "LocalBusiness",
    "@id": `${SITE_URL}${businessPathFor(city, business)}#business`,
    name: business.name,
    description: business.tagline,
    url: `${SITE_URL}${businessPathFor(city, business)}`,
    ...(business.phone ? { telephone: business.phone } : {}),
    ...(business.email ? { email: business.email } : {}),
    ...(business.founded ? { foundingDate: String(business.founded) } : {}),
    ...(business.logo
      ? { logo: `${SITE_URL}${business.logo}`, image: `${SITE_URL}${business.logo}` }
      : {}),
    address: {
      "@type": "PostalAddress",
      ...(business.address.street ? { streetAddress: business.address.street } : {}),
      addressLocality: business.address.city,
      addressRegion: business.address.state,
      ...(business.address.zip ? { postalCode: business.address.zip } : {}),
      addressCountry: "US",
    },
    areaServed: business.serviceAreas.map((name) => ({ "@type": "Place", name })),
    knowsAbout: business.services,
    // The licence string is what the company prints, so it is published as a
    // credential identifier — not as a verified or endorsed status.
    ...(business.license
      ? {
          hasCredential: {
            "@type": "EducationalOccupationalCredential",
            credentialCategory: "license",
            identifier: business.license.published,
          },
        }
      : {}),
    sameAs: [business.website],
    parentOrganization: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };
}

/** The trade hub's listings as an ordered list, for search and answer engines. */
export function itemListSchema(
  trade: Trade,
  businesses: Business[],
  city: City,
): JsonLdObject {
  const url = `${SITE_URL}/${city.slug}/${trade.slug}/`;

  return {
    "@type": "ItemList",
    "@id": `${url}#list`,
    name: `${trade.name} in ${city.name}, ${city.state}`,
    description: trade.blurb,
    numberOfItems: businesses.length,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    itemListElement: businesses.map((business, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": business.schemaType || "LocalBusiness",
        name: business.name,
        url: `${SITE_URL}${businessPathFor(city, business)}`,
        ...(business.phone ? { telephone: business.phone } : {}),
      },
    })),
  };
}

export function breadcrumbSchema(
  city: City,
  label: string,
  path: string,
): JsonLdObject {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_URL}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: `${city.name}, ${city.state}`,
        item: `${SITE_URL}/${city.slug}/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: label,
        item: `${SITE_URL}${path}`,
      },
    ],
  };
}

export function articleSchema(
  story: StoryMeta,
  business: Business | null,
  city: City,
): JsonLdObject {
  const url = `${SITE_URL}/${city.slug}/stories/${story.slug}/`;

  return {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: story.title,
    description: story.dek,
    datePublished: story.date,
    dateModified: story.date,
    articleSection: getTradeName(city.slug, story.trade),
    ...(story.hero ? { image: [`${SITE_URL}${story.hero}`] } : {}),
    author: { "@type": "Organization", name: story.author, url: SITE_URL },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    ...(business
      ? {
          about: {
            "@type": business.schemaType || "LocalBusiness",
            name: business.name,
            url: `${SITE_URL}${businessPathFor(city, business)}`,
          },
        }
      : {}),
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
  };
}

function businessPathFor(city: City, business: Business): string {
  return `/${city.slug}/${business.slug}/`;
}

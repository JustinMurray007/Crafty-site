import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BusinessCard } from "@/components/BusinessCard";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import {
  SITE_NAME,
  SITE_URL,
  formatDate,
  formatMonth,
  getBusinesses,
  getBusinessesByTrade,
  getCities,
  getCity,
  getRegions,
  getStories,
  getTrades,
} from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCities().map((city) => ({ city: city.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: citySlug } = await params;
  const city = getCity(citySlug);
  if (!city) return { title: "City not found" };

  return {
    title: `${city.name}, ${city.state} — cabinet makers, roofers, designers & trades`,
    description: city.hero.dek,
    alternates: { canonical: `/${city.slug}/` },
    openGraph: {
      title: `${city.name} — ${SITE_NAME}`,
      description: city.hero.dek,
      url: `/${city.slug}/`,
      images: [{ url: city.hero.image, alt: city.hero.imageAlt }],
    },
  };
}

export default async function CityPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city: citySlug } = await params;
  const city = getCity(citySlug);
  if (!city) notFound();

  const businesses = getBusinesses(city.slug);
  const stories = getStories(city.slug);
  const trades = getTrades(city.slug);
  const regions = getRegions(city.slug);
  const activeTrades = trades.filter((trade) => trade.status === "active");
  const populated = trades.filter((trade) => trade.count > 0);

  return (
    <main id="main">
      <SchemaMarkup
        data={{
          "@type": "CollectionPage",
          "@id": `${SITE_URL}/${city.slug}/#page`,
          name: `${city.name} builders and trades — ${SITE_NAME}`,
          description: city.hero.dek,
          url: `${SITE_URL}/${city.slug}/`,
          isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
          about: {
            "@type": "City",
            name: city.name,
            address: {
              "@type": "PostalAddress",
              addressLocality: city.name,
              addressRegion: city.state,
              addressCountry: "US",
            },
          },
          hasPart: businesses.map((business) => ({
            "@type": business.schemaType || "LocalBusiness",
            name: business.name,
            url: `${SITE_URL}/${city.slug}/${business.slug}/`,
          })),
        }}
      />

      <div className="wrap breadcrumb">
        <Link href="/">Home</Link>
        <span className="sep">/</span>
        <span>{city.name}</span>
      </div>

      <header className="wrap detail-hero">
        <p className="eyebrow">
          {city.hero.eyebrow} · {city.county}
        </p>
        <h1>{city.hero.headline}</h1>
        <p className="detail-lede">{city.hero.dek}</p>
        <div className="detail-actions">
          <a href="#directory" className="btn btn-primary">
            See the listings
            <span aria-hidden="true">↓</span>
          </a>
          <a href="#nominate" className="btn btn-ghost">
            Nominate a builder
          </a>
        </div>

        <figure className="hero-figure-wide">
          <Image
            src={city.hero.image}
            alt={city.hero.imageAlt}
            fill
            priority
            sizes="(max-width: 1160px) 100vw, 1160px"
          />
          <figcaption className="hero-caption">{city.hero.imageCaption}</figcaption>
        </figure>
      </header>

      <div className="wrap stats-inset">
        <div className="stats">
          <div>
            <div className="stat-value mono">{businesses.length}</div>
            <div className="stat-label">Businesses listed</div>
          </div>
          <div>
            <div className="stat-value mono">{activeTrades.length}</div>
            <div className="stat-label">Trades covered</div>
          </div>
          <div>
            <div className="stat-value mono">{stories.length}</div>
            <div className="stat-label">Field notes</div>
          </div>
          <div>
            <div className="stat-value">{formatMonth(city.updated)}</div>
            <div className="stat-label">Last built</div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="wrap grid-about">
          <div>
            <p className="eyebrow">About this guide</p>
            <div className="prose intro-prose">
              {city.intro.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          </div>

          <aside className="panel">
            <h2 className="panel-title">Areas covered</h2>
            <div className="chips">
              {city.neighborhoods.map((neighborhood) => (
                <span className="chip" key={neighborhood}>
                  {neighborhood}
                </span>
              ))}
            </div>
            <p className="panel-note">
              Shops outside the city limits — Lemon Grove, National City,
              Oceanside, El Cajon — are included where they publish a San Diego
              County service area. Each profile lists the business&rsquo;s own
              stated coverage.
            </p>
            <div className="panel-block">
              <div className="meta-label">Open data</div>
              <p className="small">
                Every listing, licence string and link as JSON —{" "}
                <a href={`/data/${city.slug}`}>
                  /data/{city.slug}
                </a>
                .
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section" id="areas">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">By area</p>
              <h2 className="section-title">Start with the part of the county you live in.</h2>
              <p className="section-note">
                Grouped by where each shop keeps its address, not by where it
                will travel. Most list a county-wide service area on their
                profile — so use this to find the shop nearest you, then read the
                coverage.
              </p>
            </div>
            <span className="small">
              {regions.length} areas · {businesses.length} listings
            </span>
          </div>

          <div className="region-rows">
            {regions.map((region) => (
              <div className="region-row" key={region.slug}>
                <div className="region-row-head">
                  <h3>{region.name}</h3>
                  <span className="count-pill">
                    {region.businesses.length} listed
                  </span>
                </div>
                <p className="region-row-body">
                  {region.businesses.map((business, index) => (
                    <span key={business.slug}>
                      <Link href={`/${city.slug}/${business.slug}/`}>
                        {business.name}
                      </Link>
                      {index < region.businesses.length - 1 ? (
                        <span className="sep"> · </span>
                      ) : null}
                    </span>
                  ))}
                </p>
                <p className="small">{region.blurb}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="trades">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Trades</p>
              <h2 className="section-title">Who we have listed, by trade.</h2>
              <p className="section-note">
                Seven categories, three businesses each. Categories beyond these
                stay open for nominations rather than being filled with
                placeholders.
              </p>
            </div>
            <span className="small">
              {activeTrades.length} categories · {businesses.length} listings
            </span>
          </div>

          <div className="index-list">
            {trades.map((trade, index) => (
              <Link
                key={trade.slug}
                href={`/${city.slug}/${trade.slug}/`}
                className="index-row"
              >
                <span className="index-num">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="index-title">{trade.name}</h3>
                  <p className="index-blurb">{trade.blurb}</p>
                </div>
                <div className="index-side">
                  {trade.count > 0 ? (
                    <span className="count-pill">{trade.count} listed</span>
                  ) : (
                    <span className="count-pill">Nominating</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="directory">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">The directory</p>
              <h2 className="section-title">
                {businesses.length} businesses worth a call.
              </h2>
              <p className="section-note">
                Grouped by trade. Every listing is assembled from the
                company&rsquo;s published details and carries the date it was
                built.
              </p>
            </div>
          </div>

          {populated.map((trade) => (
            <div className="trade-group" key={trade.slug} id={`trade-${trade.slug}`}>
              <div className="trade-group-head">
                <h3 className="subhead">{trade.name}</h3>
                <Link
                  href={`/${city.slug}/${trade.slug}/`}
                  className="section-link"
                >
                  {trade.name} in {city.name}
                </Link>
              </div>
              <div className="grid-3">
                {getBusinessesByTrade(city.slug, trade.slug).map((business) => (
                  <BusinessCard
                    key={business.slug}
                    business={business}
                    citySlug={city.slug}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="stories">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Field notes</p>
              <h2 className="section-title">What the work actually takes.</h2>
              <p className="section-note">
                Explainers and reported pieces on real projects — budgets, change
                orders, and the decisions that do not make it into a portfolio
                page.
              </p>
            </div>
          </div>

          {stories.length > 0 ? (
            <div className="index-list">
              {stories.map((story, index) => (
                <Link
                  key={story.slug}
                  href={`/${city.slug}/stories/${story.slug}/`}
                  className="index-row"
                >
                  <span className="index-num">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="index-title">{story.title}</h3>
                    <p className="index-blurb">{story.dek}</p>
                  </div>
                  <div className="index-side">
                    {formatDate(story.date)}
                    <br />
                    {story.readingTime} min read
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="pill pill-muted">In progress</span>
              <h2>The first field note is being reported.</h2>
              <p>
                Every story starts with a finished project and a client who will
                talk about the budget. Nothing is published before that.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="nominate" id="nominate">
        <div className="wrap nominate-inner">
          <div>
            <p className="eyebrow">Nominations</p>
            <h2>Know a builder who does it right?</h2>
            <p>
              Tell us who, and why. We start with the public record — licence,
              address, the work a company shows — then write back either way.
              There is no fee to be listed and no way to pay for placement.
            </p>
          </div>
          <div className="nominate-actions">
            <a
              className="btn btn-primary"
              href="mailto:hello@craftbuildcreate.com?subject=Nomination"
            >
              Nominate a builder
              <span aria-hidden="true">↗</span>
            </a>
            <span className="small">A name and a website is enough to start.</span>
          </div>
        </div>
      </section>
    </main>
  );
}

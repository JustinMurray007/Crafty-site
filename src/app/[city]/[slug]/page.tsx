import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeGenerator } from "@/components/BadgeGenerator";
import { BusinessCard } from "@/components/BusinessCard";
import { ComparisonTable } from "@/components/ComparisonTable";
import { CorrectionLink } from "@/components/CorrectionLink";
import {
  SchemaMarkup,
  breadcrumbSchema,
  itemListSchema,
  localBusinessSchema,
} from "@/components/SchemaMarkup";
import type { Business, City, Trade } from "@/lib/content";
import {
  LICENSE_STATUS_LABEL,
  SITE_URL,
  formatDate,
  getBusiness,
  getBusinesses,
  getBusinessesByTrade,
  getCities,
  getCity,
  getRegionName,
  getStories,
  getTrade,
} from "@/lib/content";

export const dynamicParams = false;

/**
 * One route, two page types: trade hubs (/san-diego/roofing) and business
 * profiles (/san-diego/alma-roofing). The static `stories` segment wins over
 * this dynamic one, so editorial URLs never collide here.
 */
export function generateStaticParams() {
  return getCities().flatMap((city) => [
    ...city.trades.map((trade) => ({ city: city.slug, slug: trade.slug })),
    ...getBusinesses(city.slug).map((business) => ({
      city: city.slug,
      slug: business.slug,
    })),
  ]);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; slug: string }>;
}): Promise<Metadata> {
  const { city: citySlug, slug } = await params;
  const city = getCity(citySlug);
  if (!city) return { title: "Not found" };

  const trade = getTrade(citySlug, slug);
  if (trade) {
    return {
      title: `${trade.name} in ${city.name}, ${city.state}`,
      description: trade.blurb,
      alternates: { canonical: `/${citySlug}/${slug}/` },
      openGraph: {
        title: `${trade.name} in ${city.name}`,
        description: trade.blurb,
        url: `/${citySlug}/${slug}/`,
      },
    };
  }

  const business = getBusiness(citySlug, slug);
  if (business) {
    return {
      title: `${business.name} — ${business.tradeLabel} in ${city.name}`,
      description: business.tagline,
      alternates: { canonical: `/${citySlug}/${slug}/` },
      openGraph: {
        title: `${business.name} — ${city.name}`,
        description: business.tagline,
        url: `/${citySlug}/${slug}/`,
        ...(business.logo
          ? { images: [{ url: business.logo, alt: business.logoAlt }] }
          : {}),
      },
    };
  }

  return { title: "Not found" };
}

export default async function TradeOrBusinessPage({
  params,
}: {
  params: Promise<{ city: string; slug: string }>;
}) {
  const { city: citySlug, slug } = await params;
  const city = getCity(citySlug);
  if (!city) notFound();

  const trade = getTrade(citySlug, slug);
  if (trade) {
    return (
      <TradeHub
        city={city}
        trade={trade}
        businesses={getBusinessesByTrade(citySlug, trade.slug)}
      />
    );
  }

  const business = getBusiness(citySlug, slug);
  if (business) {
    return <BusinessProfile city={city} business={business} />;
  }

  notFound();
}

function Breadcrumb({ city, label }: { city: City; label: string }) {
  return (
    <div className="wrap breadcrumb">
      <Link href="/">Home</Link>
      <span className="sep">/</span>
      <Link href={`/${city.slug}/`}>{city.name}</Link>
      <span className="sep">/</span>
      <span>{label}</span>
    </div>
  );
}

function NominateBand() {
  return (
    <section className="nominate" id="nominate">
      <div className="wrap nominate-inner">
        <div>
          <p className="eyebrow">Nominations</p>
          <h2>Know a builder who does it right?</h2>
          <p>
            Tell us who, and why. We start with the public record — licence,
            address, the work a company shows — then write back either way. There
            is no fee to be listed and no way to pay for placement.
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
  );
}

function TradeHub({
  city,
  trade,
  businesses,
}: {
  city: City;
  trade: Trade;
  businesses: Business[];
}) {
  const nominating = businesses.length === 0;

  return (
    <main id="main">
      <SchemaMarkup
        data={[
          breadcrumbSchema(city, trade.name, `/${city.slug}/${trade.slug}/`),
          itemListSchema(trade, businesses, city),
        ]}
      />
      <Breadcrumb city={city} label={trade.name} />

      <header className="wrap detail-hero">
        <p className="eyebrow">
          {city.name}, {city.state} · Trade
        </p>
        <h1>
          {trade.name} in {city.name}
        </h1>
        <p className="detail-lede">{trade.blurb}</p>
        <div className="detail-actions">
          <span className="count-pill">
            {nominating
              ? "Nominating"
              : `${businesses.length} ${businesses.length === 1 ? "listing" : "listings"}`}
          </span>
          <span className="small">Built {formatDate(city.updated)}</span>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          {nominating ? (
            <div className="empty-state">
              <span className="pill pill-muted">Nominating</span>
              <h2>
                {trade.note ??
                  `No ${trade.name.toLowerCase()} have been listed in ${city.name} yet.`}
              </h2>
              <p>
                We would rather leave a category empty than fill it with the best
                of a bad set of options. If you know someone who belongs here, send
                the name — the process is identical for everyone.
              </p>
              <a className="btn btn-ghost" href="#nominate">
                Nominate a business
              </a>
            </div>
          ) : (
            <div className="grid-3">
              {businesses.map((business) => (
                <BusinessCard
                  key={business.slug}
                  business={business}
                  citySlug={city.slug}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {businesses.length > 1 ? (
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <p className="eyebrow">Side by side</p>
                <h2 className="section-title">
                  Compare the {trade.name.toLowerCase()}.
                </h2>
                <p className="section-note">
                  Based in is where the shop keeps its address. The licence
                  column is the company&rsquo;s own number, and says so when it
                  has not been checked with the board.
                </p>
              </div>
            </div>
            <ComparisonTable city={city} businesses={businesses} />
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="wrap grid-about">
          <div>
            <h2 className="subhead">How these listings are built</h2>
            <ul className="note-list">
              <li>
                Address, phone, services and history come from the
                company&rsquo;s own website, not from a lead-generation feed.
              </li>
              <li>
                Licence numbers appear exactly as the company publishes them,
                class included. Where a business publishes none, the profile says
                nothing about licensing rather than implying a check.
              </li>
              <li>
                A printed number is not a checked one. Every listing states
                whether the CSLB record has been read, and none of these has yet
                — the status is shown on each profile, in plain words.
              </li>
              <li>
                Nothing is paid for. No business can buy a listing, a rank or a
                badge.
              </li>
              <li>
                Every profile carries the date it was assembled, and one email
                gets an error corrected or the listing pulled.
              </li>
            </ul>
          </div>

          <aside className="panel">
            <h2 className="panel-title">Before you compare quotes</h2>
            <ul className="mini-list">
              <li>
                <strong>Insist on a written scope.</strong> Line items, allowances
                and who pulls the permit.
              </li>
              <li>
                <strong>Ask who is on site daily.</strong> The owner, a lead
                carpenter, or a rotating cast — it changes the job.
              </li>
              <li>
                <strong>Compare schedules, not just totals.</strong> A cheap bid
                that runs eight weeks long is not cheap.
              </li>
            </ul>
          </aside>
        </div>
      </section>

      <NominateBand />
    </main>
  );
}

function BusinessProfile({ city, business }: { city: City; business: Business }) {
  const trade = getTrade(city.slug, business.trade);
  const relatedStory = getStories(city.slug).find(
    (story) => story.business === business.slug,
  );
  const listedPath = `/${city.slug}/${business.slug}/`;
  const cityLine = `${business.address.city}, ${business.address.state}`;
  const cityLineWithZip = business.address.zip
    ? `${cityLine} ${business.address.zip}`
    : cityLine;

  return (
    <main id="main">
      <SchemaMarkup
        data={[
          localBusinessSchema(business, city),
          breadcrumbSchema(city, business.name, listedPath),
        ]}
      />
      <Breadcrumb city={city} label={business.name} />

      <header className="wrap detail-hero">
        <p className="eyebrow">
          {business.tradeLabel} · {business.neighborhood}
        </p>
        <h1>{business.name}</h1>
        <p className="detail-lede">{business.tagline}</p>
        <div className="detail-actions">
          <span className="pill pill-muted">
            Public record · {formatDate(business.verification.checked)}
          </span>
          <a
            className="btn btn-primary"
            href={business.website}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit website
            <span aria-hidden="true">↗</span>
          </a>
          {business.email ? (
            <a className="btn btn-ghost" href={`mailto:${business.email}`}>
              Email
            </a>
          ) : null}
        </div>

        {business.logo ? (
          <div className="profile-logo">
            <Image
              src={business.logo}
              alt={business.logoAlt ?? `${business.name} logo`}
              fill
              priority
              sizes="304px"
            />
          </div>
        ) : null}
      </header>

      <div className="wrap detail-layout">
        <div className="detail-col">
          <section>
            <h2 className="subhead">About</h2>
            <div className="prose">
              {business.about.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section>
            <h2 className="subhead">Services</h2>
            <ul className="services-list">
              {business.services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          </section>

          {relatedStory ? (
            <section>
              <h2 className="subhead">Field note</h2>
              <Link
                href={`/${city.slug}/stories/${relatedStory.slug}/`}
                className="card"
              >
                <div className="card-body">
                  <span className="card-kicker">Project story</span>
                  <h3 className="card-title">{relatedStory.title}</h3>
                  <p className="card-text">{relatedStory.dek}</p>
                  <div className="card-foot">
                    <span>{formatDate(relatedStory.date)}</span>
                    <span>{relatedStory.readingTime} min read</span>
                  </div>
                </div>
              </Link>
            </section>
          ) : null}
        </div>

        <div className="detail-col">
          <aside className="panel">
            <h2 className="panel-title">Contact</h2>
            <div className="contact-list">
              {business.phone ? (
                <div className="contact-row">
                  <span className="k">Phone</span>
                  <a
                    className="v"
                    href={`tel:${business.phone.replace(/[^\d+]/g, "")}`}
                  >
                    {business.phone}
                  </a>
                </div>
              ) : null}
              {business.email ? (
                <div className="contact-row">
                  <span className="k">Email</span>
                  <a className="v" href={`mailto:${business.email}`}>
                    {business.email}
                  </a>
                </div>
              ) : null}
              <div className="contact-row">
                <span className="k">Website</span>
                <a
                  className="v"
                  href={business.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {business.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                </a>
              </div>
              <div className="contact-row">
                <span className="k">Address</span>
                <span className="v">
                  {business.address.street ? (
                    <>
                      {business.address.street}
                      <br />
                    </>
                  ) : null}
                  {cityLineWithZip}
                </span>
              </div>
            </div>
            <p className="panel-note">
              Address and phone are the business&rsquo;s published details. Call
              ahead before visiting a shop that runs by appointment.
            </p>
          </aside>

          <aside className="panel">
            <h2 className="panel-title">Details</h2>
            <div className="meta-grid">
              <div>
                <div className="meta-label">Trade</div>
                <div className="meta-value">
                  <Link href={`/${city.slug}/${business.trade}/`}>
                    {trade?.name ?? business.tradeLabel}
                  </Link>
                </div>
              </div>
              <div>
                <div className="meta-label">Based in</div>
                <div className="meta-value">
                  {business.neighborhood}
                  <br />
                  <span className="small">
                    {getRegionName(city.slug, business.region)}
                  </span>
                </div>
              </div>
              {business.founded ? (
                <div>
                  <div className="meta-label">Founded</div>
                  <div className="meta-value">{business.founded}</div>
                </div>
              ) : null}
              <div>
                <div className="meta-label">Licence</div>
                {business.license ? (
                  <>
                    <div className="meta-value">
                      {business.license.published}
                    </div>
                    <span
                      className={`lic-status lic-${business.license.status}`}
                    >
                      {LICENSE_STATUS_LABEL[business.license.status]}
                      {business.license.checked
                        ? ` · ${formatDate(business.license.checked)}`
                        : ""}
                    </span>
                  </>
                ) : (
                  <div className="meta-value muted">None published</div>
                )}
              </div>
            </div>
            <div className="panel-block">
              <div className="meta-label">Service area</div>
              <div className="chips">
                {business.serviceAreas.map((area) => (
                  <span className="chip" key={area}>
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </aside>

          <aside className="panel">
            <h2 className="panel-title">Listing notes</h2>
            <span className="pill pill-muted">Public record</span>
            <div className="panel-block">
              <ul className="note-list">
                {business.verification.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
            <div className="panel-block">
              <p className="small">
                {business.license
                  ? `Licence ${business.license.published} is reproduced from the company's own site. It has not been read against the CSLB record yet.`
                  : "This company publishes no CSLB licence number, so none is shown here. Absence means nothing was published — not that the business is unlicensed."}
              </p>
            </div>
            <p className="panel-note">
              Built {formatDate(business.verification.checked)}. One email fixes
              an error or pulls the listing — no argument and no fee.
            </p>
            <div className="panel-actions">
              <CorrectionLink business={business} city={city} />
            </div>
          </aside>

          <aside className="panel">
            <h2 className="panel-title">&ldquo;Featured in&rdquo; badge</h2>
            <BadgeGenerator
              href={`${SITE_URL}${listedPath}`}
              cityName={city.name}
              businessName={business.name}
            />
          </aside>
        </div>
      </div>

      <NominateBand />
    </main>
  );
}

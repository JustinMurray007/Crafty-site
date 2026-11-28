import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BusinessCard } from "@/components/BusinessCard";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import {
  SITE_NAME,
  SITE_URL,
  formatDate,
  formatMonth,
  getBusinesses,
  getCities,
  getFeaturedBusinesses,
  getStories,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "the builders worth knowing in San Diego",
  description:
    "An independent San Diego directory of cabinet makers, roofers, interior designers, metalworkers, glass studios and remodelers — listed from their own published details, with no paid placements.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const cities = getCities();
  const city = cities[0];

  if (!city) {
    return (
      <main id="main" className="wrap section">
        <h1 className="display-xl">Nothing published yet.</h1>
        <p className="lede">Add a city to content/cities to start the directory.</p>
      </main>
    );
  }

  const businesses = getBusinesses(city.slug);
  const featured = getFeaturedBusinesses(city.slug).slice(0, 3);
  const stories = getStories(city.slug);
  const activeTrades = city.trades.filter((trade) => trade.status === "active");
  const lead = stories[0];
  const leadTrade = lead
    ? city.trades.find((trade) => trade.slug === lead.trade)
    : undefined;

  return (
    <main id="main">
      <SchemaMarkup
        data={{
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: SITE_NAME,
          url: SITE_URL,
          description:
            "An independent San Diego directory of cabinet makers, roofers, designers, metalworkers, glass studios and remodelers.",
          inLanguage: "en-US",
          publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        }}
      />

      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">San Diego · Directory &amp; field notes</p>
            <h1 className="display-xl">The builders worth knowing.</h1>
            <p className="lede">
              A small, slowly assembled directory of cabinet makers, roofers,
              metalworkers, glass studios and remodelers doing careful work in San
              Diego — plus the stories behind what they build.
            </p>
            <div className="hero-actions">
              <Link href={`/${city.slug}/`} className="btn btn-primary">
                Browse {city.name}
                <span aria-hidden="true">→</span>
              </Link>
              <Link href={`/${city.slug}/#stories`} className="btn btn-ghost">
                Read the field notes
              </Link>
            </div>
          </div>

          <figure className="hero-figure">
            <Image
              src="/images/hero-craft.jpg"
              alt="A craftsperson's hands on a workbench beside hand tools and folded plans in a sunlit workshop."
              fill
              priority
              sizes="(max-width: 1000px) 100vw, 40vw"
            />
            <figcaption className="hero-caption">
              A finish carpenter&rsquo;s bench, Point Loma
            </figcaption>
          </figure>
        </div>

        <div className="wrap">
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
      </section>

      <section className="section" id="method">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">How a listing is built</p>
              <h2 className="section-title">Published details. No paid placements.</h2>
              <p className="section-note">
                Nobody buys their way onto this list. Every listing is assembled
                from what the business itself publishes, dated, and open to
                correction.
              </p>
            </div>
          </div>

          <div className="method">
            <div className="method-item">
              <div className="method-num">01</div>
              <h3 className="method-title">Details from the source</h3>
              <p className="method-text">
                Address, phone, services and history are taken from the
                company&rsquo;s own website. Where a business does not publish
                something, the field stays empty — we do not fill gaps with
                guesses.
              </p>
            </div>
            <div className="method-item">
              <div className="method-num">02</div>
              <h3 className="method-title">Licenses as published</h3>
              <p className="method-text">
                Where a contractor prints its CSLB number, we show it exactly as
                written, class and all. Where it does not, we say so rather than
                implying a check we have not run.
              </p>
            </div>
            <div className="method-item">
              <div className="method-num">03</div>
              <h3 className="method-title">Dated, and open to correction</h3>
              <p className="method-text">
                Every profile carries the date it was assembled. If you are the
                business and something here is wrong, one email gets it fixed or
                pulled — no argument, no fee.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Cities</p>
              <h2 className="section-title">Where we have done the legwork.</h2>
              <p className="section-note">
                One city at a time, on foot. Expansion happens when the research
                can be done properly, not when a market looks good.
              </p>
            </div>
            <span className="small">Est. 2026</span>
          </div>

          <div className="grid-2">
            {cities.map((entry) => {
              const count = getBusinesses(entry.slug).length;
              const trades = entry.trades.filter(
                (trade) => trade.status === "active",
              ).length;

              return (
                <Link key={entry.slug} href={`/${entry.slug}/`} className="card">
                  <div className="card-media">
                    <Image
                      src={entry.hero.image}
                      alt={entry.hero.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                    />
                  </div>
                  <div className="card-body">
                    <span className="card-kicker">{entry.state} · City guide</span>
                    <h3 className="card-title">{entry.name}</h3>
                    <p className="card-text">{entry.tagline}</p>
                    <div className="card-foot">
                      <span>
                        {count} listed · {trades} trades
                      </span>
                      <span>Open guide →</span>
                    </div>
                  </div>
                </Link>
              );
            })}

            <div className="card card-soon">
              <span className="card-kicker">Next</span>
              <h3 className="card-title">Portland, 2027</h3>
              <p className="card-text">
                If you build there and want to be considered early, send a name.
                We start every city the same way: with the public record.
              </p>
              <div className="card-foot">
                <span>Nominations open</span>
                <Link href="/#nominate" className="section-link">
                  Nominate
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">The directory</p>
              <h2 className="section-title">Three to start with.</h2>
              <p className="section-note">
                {businesses.length} businesses across {activeTrades.length} trades
                — cabinet shops, roofers, designers, metalworkers, glass studios
                and outdoor builders.
              </p>
            </div>
            <Link href={`/${city.slug}/#directory`} className="section-link">
              All {businesses.length} listings
            </Link>
          </div>

          <div className="grid-3">
            {featured.map((business) => (
              <BusinessCard
                key={business.slug}
                business={business}
                citySlug={city.slug}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="stories">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Field notes</p>
              <h2 className="section-title">Stories from the jobsite.</h2>
              <p className="section-note">
                Longer pieces on budgets, mistakes and the details that decide
                whether a house lasts another fifty years.
              </p>
            </div>
            <Link href={`/${city.slug}/#stories`} className="section-link">
              All field notes
            </Link>
          </div>

          {lead ? (
            <Link
              href={`/${city.slug}/stories/${lead.slug}/`}
              className="card story-lead"
            >
              <div className="story-lead-media">
                <Image
                  src={lead.hero}
                  alt={lead.heroAlt}
                  fill
                  sizes="(max-width: 860px) 100vw, 46vw"
                />
              </div>
              <div className="card-body story-lead-body">
                <span className="card-kicker">
                  {leadTrade?.name ?? "Field note"} · {formatDate(lead.date)}
                </span>
                <h3 className="story-lead-title">{lead.title}</h3>
                <p className="card-text">{lead.dek}</p>
                <div className="card-foot">
                  <span>{lead.author}</span>
                  <span>{lead.readingTime} min read</span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="empty-state">
              <span className="pill pill-muted">In progress</span>
              <h2>The first field note is being reported.</h2>
              <p>
                We publish when a project is finished and the numbers are real.
                No previews, no press releases.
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

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SchemaMarkup, articleSchema } from "@/components/SchemaMarkup";
import {
  formatDate,
  getBusiness,
  getCities,
  getCity,
  getStories,
  getStory,
  getTradeName,
} from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCities().flatMap((city) =>
    getStories(city.slug).map((story) => ({
      city: city.slug,
      storySlug: story.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; storySlug: string }>;
}): Promise<Metadata> {
  const { city: citySlug, storySlug } = await params;
  const city = getCity(citySlug);
  const story = await getStory(citySlug, storySlug);
  if (!city || !story) return { title: "Story not found" };

  const { meta } = story;
  const path = `/${city.slug}/stories/${meta.slug}/`;

  return {
    title: meta.title,
    description: meta.dek,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      title: meta.title,
      description: meta.dek,
      url: path,
      publishedTime: meta.date,
      authors: [meta.author],
      images: [{ url: meta.hero, alt: meta.heroAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.dek,
    },
  };
}

export default async function StoryPage({
  params,
}: {
  params: Promise<{ city: string; storySlug: string }>;
}) {
  const { city: citySlug, storySlug } = await params;
  const city = getCity(citySlug);
  if (!city) notFound();

  const story = await getStory(citySlug, storySlug);
  if (!story) notFound();

  const { meta, Content } = story;
  const business = getBusiness(citySlug, meta.business);
  const tradeName = getTradeName(citySlug, meta.trade);
  const more = getStories(citySlug)
    .filter((entry) => entry.slug !== meta.slug)
    .slice(0, 3);

  return (
    <main id="main">
      <SchemaMarkup data={articleSchema(meta, business, city)} />

      <div className="wrap breadcrumb">
        <Link href="/">Home</Link>
        <span className="sep">/</span>
        <Link href={`/${city.slug}/`}>{city.name}</Link>
        <span className="sep">/</span>
        <Link href={`/${city.slug}/#stories`}>Field notes</Link>
        <span className="sep">/</span>
        <span>{tradeName}</span>
      </div>

      <header className="wrap story-header">
        <p className="eyebrow">
          {tradeName} · Field note
        </p>
        <h1 className="story-title">{meta.title}</h1>
        <p className="story-dek">{meta.dek}</p>

        <div className="byline">
          <strong>{meta.author}</strong>
          {meta.role ? (
            <>
              <span className="dot">·</span>
              <span>{meta.role}</span>
            </>
          ) : null}
          <span className="dot">·</span>
          <time dateTime={meta.date}>{formatDate(meta.date)}</time>
          <span className="dot">·</span>
          <span>{meta.readingTime} min read</span>
        </div>

        <figure className="story-figure">
          <Image
            src={meta.hero}
            alt={meta.heroAlt}
            fill
            priority
            sizes="(max-width: 1160px) 100vw, 1160px"
          />
        </figure>
        {meta.heroCaption ? (
          <p className="story-caption">{meta.heroCaption}</p>
        ) : null}
      </header>

      <div className="wrap story-body">
        <article className="prose">
          <Content />
        </article>

        <aside className="story-aside">
          {business ? (
            <div className="panel">
              <h2 className="panel-title">The business</h2>
              <h3 className="biz-name">{business.name}</h3>
              <p className="biz-tag">{business.tagline}</p>
              <div className="panel-actions">
                <Link
                  className="btn btn-ghost"
                  href={`/${city.slug}/${business.slug}/`}
                >
                  View the listing
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          ) : null}

          <div className="panel">
            <h2 className="panel-title">About this piece</h2>
            <p className="small">
              An explainer, not a project report: it contains no client quotes
              and does not describe a single job. The building details describe
              common practice in San Diego&rsquo;s older housing stock, and no
              business paid for or approved this piece.
            </p>
          </div>

          {more.length > 0 ? (
            <div className="panel">
              <h2 className="panel-title">More field notes</h2>
              <ul className="mini-list">
                {more.map((entry) => (
                  <li key={entry.slug}>
                    <Link href={`/${city.slug}/stories/${entry.slug}/`}>
                      {entry.title}
                      <span className="meta">
                        {formatDate(entry.date)} · {entry.readingTime} min read
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <Link className="btn btn-ghost" href={`/${city.slug}/#directory`}>
            Back to the {city.name} directory
          </Link>
        </aside>
      </div>

      <section className="nominate" id="nominate">
        <div className="wrap nominate-inner">
          <div>
            <p className="eyebrow">Nominations</p>
            <h2>Know a builder who does it right?</h2>
            <p>
              Tell us who, and why. We start with the public record — the licence
              a company publishes, its address, the work it shows — then write
              back either way. There is no fee to be listed and no way to pay for
              placement.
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
            <span className="small">
              A name and a phone number is enough to start.
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { compile, run } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import type { ComponentType } from "react";

/**
 * Everything here runs at build time. `next build` with `output: "export"`
 * executes these functions once and writes plain HTML — no server, no database,
 * no runtime filesystem access.
 */

export const SITE_NAME = "craftbuildcreate";
export const SITE_URL = "https://craftbuildcreate.com";
export const CONTACT_EMAIL = "hello@craftbuildcreate.com";
/** The date the listings in this build were assembled. */
export const BUILT = "2026-11-28";

const CONTENT_DIR = path.join(process.cwd(), "content");
const CITY_DIR = path.join(CONTENT_DIR, "cities");
const BUSINESS_DIR = path.join(CONTENT_DIR, "businesses");
const STORY_DIR = path.join(CONTENT_DIR, "stories");

export type TradeStatus = "active" | "nominating";

export interface Trade {
  slug: string;
  name: string;
  blurb: string;
  status: TradeStatus;
  note?: string;
}

export interface TradeWithCount extends Trade {
  count: number;
}

export interface CityHero {
  eyebrow: string;
  headline: string;
  dek: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
}

/** A part of the metro a shop is based in. */
export interface RegionDef {
  slug: string;
  name: string;
  blurb: string;
}

export interface RegionWithBusinesses extends RegionDef {
  businesses: Business[];
}

export interface City {
  slug: string;
  name: string;
  state: string;
  county: string;
  tagline: string;
  hero: CityHero;
  intro: string[];
  trades: Trade[];
  regions: RegionDef[];
  neighborhoods: string[];
  updated: string;
}

export interface BusinessAddress {
  street?: string;
  city: string;
  state: string;
  zip?: string;
}

/**
 * What the company says about its licence, and what — if anything — we have
 * confirmed with the Contractors State License Board.
 *
 * `status` starts at "unchecked" for every listing. It only moves once someone
 * has actually read the CSLB record for that number; `checked` records when.
 */
export type LicenseStatus =
  | "unchecked"
  | "active"
  | "expired"
  | "not-found"
  | "not-required";

export interface LicenseInfo {
  /** Exactly as the company publishes it, class and punctuation included. */
  published: string;
  numbers: string[];
  classes: string[];
  status: LicenseStatus;
  /** Date the CSLB record was read. Null until it has been. */
  checked: string | null;
  /** Expiry shown on the CSLB record, when known. */
  expires: string | null;
  /** Where the status came from, e.g. "CSLB Instant License Check". */
  source: string | null;
}

/** How a listing was assembled, and when. */
export interface Listing {
  status: "public-record" | "in-review";
  checked: string;
  notes: string[];
}

export interface Business {
  slug: string;
  name: string;
  trade: string;
  tradeLabel: string;
  schemaType: string;
  tagline: string;
  founded?: number;
  neighborhood: string;
  /** Which part of the metro the shop keeps its address in. */
  region: string;
  address: BusinessAddress;
  serviceAreas: string[];
  services: string[];
  license?: LicenseInfo;
  phone?: string;
  email?: string;
  website: string;
  logo?: string;
  logoAlt?: string;
  featured: boolean;
  about: string[];
  verification: Listing;
}

export interface StoryMeta {
  slug: string;
  city: string;
  title: string;
  dek: string;
  date: string;
  author: string;
  role: string;
  business: string;
  trade: string;
  hero: string;
  heroAlt: string;
  heroCaption: string;
  readingTime: number;
}

export interface Story {
  meta: StoryMeta;
  Content: ComponentType;
}

/* ------------------------------------------------------------------ */
/* file helpers                                                        */
/* ------------------------------------------------------------------ */

function listFiles(dir: string, extension: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((file) => file.endsWith(extension));
}

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
}

/* ------------------------------------------------------------------ */
/* dates                                                               */
/* ------------------------------------------------------------------ */

function parseDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseDate(iso));
}

export function formatMonth(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseDate(iso));
}

/* ------------------------------------------------------------------ */
/* paths                                                               */
/* ------------------------------------------------------------------ */

export function cityPath(citySlug: string): string {
  return `/${citySlug}/`;
}

export function businessPath(citySlug: string, slug: string): string {
  return `/${citySlug}/${slug}/`;
}

export function tradePath(citySlug: string, slug: string): string {
  return `/${citySlug}/${slug}/`;
}

export function storyPath(citySlug: string, slug: string): string {
  return `/${citySlug}/stories/${slug}/`;
}

export function datasetPath(citySlug: string): string {
  return `/data/${citySlug}`;
}

/* ------------------------------------------------------------------ */
/* cities                                                              */
/* ------------------------------------------------------------------ */

export function getCities(): City[] {
  return listFiles(CITY_DIR, ".json")
    .map((file) => readJson<City>(path.join(CITY_DIR, file)))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getCity(slug: string): City | null {
  const file = path.join(CITY_DIR, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  return readJson<City>(file);
}

/* ------------------------------------------------------------------ */
/* businesses                                                          */
/* ------------------------------------------------------------------ */

export function getBusinesses(citySlug: string): Business[] {
  const dir = path.join(BUSINESS_DIR, citySlug);
  return listFiles(dir, ".json")
    .map((file) => readJson<Business>(path.join(dir, file)))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getFeaturedBusinesses(citySlug: string): Business[] {
  const all = getBusinesses(citySlug);
  const featured = all.filter((business) => business.featured);
  return featured.length > 0 ? featured : all.slice(0, 3);
}

export function getBusiness(citySlug: string, slug: string): Business | null {
  const file = path.join(BUSINESS_DIR, citySlug, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  return readJson<Business>(file);
}

export function getBusinessesByTrade(citySlug: string, tradeSlug: string): Business[] {
  return getBusinesses(citySlug).filter((business) => business.trade === tradeSlug);
}

export function getBusinessesByRegion(citySlug: string, regionSlug: string): Business[] {
  return getBusinesses(citySlug).filter((business) => business.region === regionSlug);
}

/** Regions in the city's stated order, each with the shops based there. */
export function getRegions(citySlug: string): RegionWithBusinesses[] {
  const city = getCity(citySlug);
  if (!city) return [];
  return city.regions.map((region) => ({
    ...region,
    businesses: getBusinessesByRegion(citySlug, region.slug),
  }));
}

export function getRegionName(citySlug: string, regionSlug: string): string {
  const city = getCity(citySlug);
  return city?.regions.find((region) => region.slug === regionSlug)?.name ?? regionSlug;
}

/* ------------------------------------------------------------------ */
/* licences                                                            */
/* ------------------------------------------------------------------ */

/** Plain-language status for a licence record. */
export const LICENSE_STATUS_LABEL: Record<LicenseStatus, string> = {
  unchecked: "Not checked with CSLB",
  active: "CSLB active",
  expired: "CSLB expired",
  "not-found": "Not found at CSLB",
  "not-required": "No CSLB licence required",
};

export function licenseNumbers(business: Business): string {
  return business.license?.numbers.join(" · ") ?? "";
}

/* ------------------------------------------------------------------ */
/* trades                                                              */
/* ------------------------------------------------------------------ */

export function getTrades(citySlug: string): TradeWithCount[] {
  const city = getCity(citySlug);
  if (!city) return [];
  return city.trades.map((trade) => ({
    ...trade,
    count: getBusinessesByTrade(citySlug, trade.slug).length,
  }));
}

export function getTrade(citySlug: string, tradeSlug: string): Trade | null {
  const city = getCity(citySlug);
  if (!city) return null;
  return city.trades.find((trade) => trade.slug === tradeSlug) ?? null;
}

export function getTradeName(citySlug: string, tradeSlug: string): string {
  return getTrade(citySlug, tradeSlug)?.name ?? tradeSlug;
}

/* ------------------------------------------------------------------ */
/* stories                                                             */
/* ------------------------------------------------------------------ */

function estimateReadingTime(source: string): number {
  const words = source
    .replace(/[#>*_`[\]()-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(2, Math.round(words / 215));
}

function parseStory(citySlug: string, slug: string, raw: string) {
  const { data, content } = matter(raw);

  const meta: StoryMeta = {
    slug,
    city: citySlug,
    title: String(data.title ?? slug),
    dek: String(data.dek ?? ""),
    date: String(data.date ?? ""),
    author: String(data.author ?? SITE_NAME),
    role: String(data.role ?? ""),
    business: String(data.business ?? ""),
    trade: String(data.trade ?? ""),
    hero: String(data.hero ?? ""),
    heroAlt: String(data.heroAlt ?? ""),
    heroCaption: String(data.heroCaption ?? ""),
    readingTime: estimateReadingTime(content),
  };

  return { meta, content };
}

export function getStories(citySlug: string): StoryMeta[] {
  const dir = path.join(STORY_DIR, citySlug);
  return listFiles(dir, ".mdx")
    .map((file) => {
      const slug = file.replace(/\.mdx$/, "");
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      return parseStory(citySlug, slug, raw).meta;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getStoriesForBusiness(citySlug: string, businessSlug: string): StoryMeta[] {
  return getStories(citySlug).filter((story) => story.business === businessSlug);
}

/** Compiles one MDX file into a React component, at build time. */
async function renderMdx(source: string): Promise<ComponentType> {
  const compiled = await compile(source, {
    outputFormat: "function-body",
    development: false,
  });

  const module = await run(
    String(compiled),
    runtime as unknown as Parameters<typeof run>[1],
  );

  return module.default as ComponentType;
}

export async function getStory(citySlug: string, slug: string): Promise<Story | null> {
  const file = path.join(STORY_DIR, citySlug, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;

  const { meta, content } = parseStory(citySlug, slug, fs.readFileSync(file, "utf8"));
  const Content = await renderMdx(content);

  return { meta, Content };
}

/* ------------------------------------------------------------------ */
/* the open dataset                                                    */
/* ------------------------------------------------------------------ */

/**
 * A plain JSON copy of everything the directory knows, published at
 * /data/<city> so other people can reuse the listings without scraping HTML.
 * Only published facts — no notes, no internal flags.
 */
export function publicDataset(city: City) {
  const businesses = getBusinesses(city.slug);

  return {
    city: city.slug,
    name: city.name,
    state: city.state,
    county: city.county,
    generated: BUILT,
    canonical: `${SITE_URL}/${city.slug}/`,
    about:
      "An independent San Diego directory compiled from each business's own published details. Licence numbers are reproduced as the company publishes them; check cslb.ca.gov for current status. No paid placements.",
    counts: {
      businesses: businesses.length,
      trades: getTrades(city.slug).length,
      stories: getStories(city.slug).length,
    },
    trades: getTrades(city.slug).map((trade) => ({
      slug: trade.slug,
      name: trade.name,
      count: trade.count,
    })),
    regions: getRegions(city.slug).map((region) => ({
      slug: region.slug,
      name: region.name,
      count: region.businesses.length,
    })),
    businesses: businesses.map((business) => ({
      slug: business.slug,
      name: business.name,
      trade: business.trade,
      tradeLabel: business.tradeLabel,
      region: business.region,
      neighborhood: business.neighborhood,
      founded: business.founded ?? null,
      address: business.address,
      phone: business.phone ?? null,
      email: business.email ?? null,
      website: business.website,
      services: business.services,
      serviceAreas: business.serviceAreas,
      license: business.license
        ? {
            published: business.license.published,
            numbers: business.license.numbers,
            classes: business.license.classes,
            status: business.license.status,
            checked: business.license.checked,
            expires: business.license.expires,
          }
        : null,
      sourceChecked: business.verification.checked,
      url: `${SITE_URL}/${city.slug}/${business.slug}/`,
    })),
    stories: getStories(city.slug).map((story) => ({
      slug: story.slug,
      title: story.title,
      dek: story.dek,
      date: story.date,
      url: `${SITE_URL}/${city.slug}/stories/${story.slug}/`,
    })),
  };
}

import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Bitter, Caveat, Lora } from "next/font/google";
import { SITE_NAME, SITE_URL, getCities } from "@/lib/content";
import "./globals.css";

/* Signwriting slab for headings, a book serif for reading, a hand for labels. */
const display = Bitter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});

const body = Lora({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
});

const hand = Caveat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-hand",
});

const description =
  "An independent San Diego directory of cabinet makers, roofers, interior designers, metalworkers, glass studios and remodelers — assembled from each business's published details, dated, and open to correction. No paid placements.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — the builders worth knowing in San Diego`,
    template: `%s · ${SITE_NAME}`,
  },
  description,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": "/feed.xml" },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — the builders worth knowing in San Diego`,
    description,
    url: "/",
    images: [
      {
        url: "/images/san-diego.jpg",
        width: 1248,
        height: 832,
        alt: "A restored 1926 Spanish-colonial bungalow in Point Loma, San Diego.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — the builders worth knowing in San Diego`,
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f3e8d3",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${hand.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

function SiteHeader() {
  const city = getCities()[0];

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link href="/" className="brand" aria-label={`${SITE_NAME} home`}>
          <span className="brand-mark" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <path
                d="M2.5 13.5 13.5 2.5M2.5 2.5l4.1 4.1M9.4 9.4l4.1 4.1"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
          {SITE_NAME}
        </Link>

        <nav className="nav" aria-label="Primary">
          <Link href={city ? `/${city.slug}/` : "/"}>Directory</Link>
          <Link href={city ? `/${city.slug}/#trades` : "/"}>Trades</Link>
          <Link href={city ? `/${city.slug}/#stories` : "/"}>Field notes</Link>
          <Link href="/#method">How we vet</Link>
        </nav>

        <Link href="/#nominate" className="header-cta">
          Nominate a builder
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}

function SiteFooter() {
  const cities = getCities();
  const city = cities[0];

  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <span className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <path
                  d="M2.5 13.5 13.5 2.5M2.5 2.5l4.1 4.1M9.4 9.4l4.1 4.1"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            {SITE_NAME}
          </span>
          <p>
            A field guide to the people who build San Diego. Every listing comes
            from the business&rsquo;s own published details, carries the date it
            was assembled, and stays open to correction.
          </p>
        </div>

        <div className="footer-col">
          <h3>Cities</h3>
          <ul>
            {cities.map((entry) => (
              <li key={entry.slug}>
                <Link href={`/${entry.slug}/`}>{entry.name}</Link>
              </li>
            ))}
            <li className="muted">Portland — 2027</li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Directory</h3>
          <ul>
            <li>
              <Link href={city ? `/${city.slug}/` : "/"}>All businesses</Link>
            </li>
            {city?.trades
              .filter((trade) => trade.status === "active")
              .map((trade) => (
                <li key={trade.slug}>
                  <Link href={`/${city.slug}/${trade.slug}/`}>{trade.name}</Link>
                </li>
              ))}
          </ul>
        </div>

        <div className="footer-col">
          <h3>The site</h3>
          <ul>
            <li>
              <Link href={city ? `/${city.slug}/#stories` : "/"}>Field notes</Link>
            </li>
            <li>
              <Link href="/#method">How we vet</Link>
            </li>
            <li>
              <Link href="/#nominate">Nominate a builder</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="wrap footer-note">
        <span>
          © {new Date().getFullYear()} {SITE_NAME} · San Diego, California
        </span>
        <span>Independent. No paid placements.</span>
      </div>
    </footer>
  );
}

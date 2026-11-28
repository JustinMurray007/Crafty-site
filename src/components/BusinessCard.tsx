import Image from "next/image";
import Link from "next/link";
import type { Business } from "@/lib/content";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((word) => /[a-z]/i.test(word) && !/^\d/.test(word))
    .slice(0, 2)
    .map((word) => word.replace(/[^A-Za-z]/g, "").charAt(0))
    .join("")
    .toUpperCase();
}

export function BusinessCard({
  business,
  citySlug,
  priority = false,
}: {
  business: Business;
  citySlug: string;
  priority?: boolean;
}) {
  return (
    <Link href={`/${citySlug}/${business.slug}/`} className="card">
      <div className="biz-media">
        {business.logo ? (
          <Image
            src={business.logo}
            alt={business.logoAlt ?? `${business.name} logo`}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 370px"
            className="logo-img"
          />
        ) : (
          <span className="biz-monogram" aria-hidden="true">
            {initials(business.name)}
          </span>
        )}
      </div>

      <div className="card-body">
        <span className="card-kicker">{business.tradeLabel}</span>
        <h3 className="biz-name">{business.name}</h3>
        <p className="biz-tag">{business.tagline}</p>

        <div className="card-foot">
          <div className="biz-meta">
            <span>{business.neighborhood}</span>
            {business.founded ? <span>Since {business.founded}</span> : null}
          </div>
          <span className="pill pill-muted">Public info</span>
        </div>
      </div>
    </Link>
  );
}

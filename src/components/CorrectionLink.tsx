import { CONTACT_EMAIL, SITE_URL } from "@/lib/content";
import type { Business, City } from "@/lib/content";

/**
 * The listing's own correction route. A mailto is deliberate: it needs no
 * backend, works in a static export, and arrives in a mailbox that a person
 * actually reads.
 */
export function CorrectionLink({
  business,
  city,
  label = "Correct or remove this listing",
}: {
  business: Business;
  city: City;
  label?: string;
}) {
  const listingUrl = `${SITE_URL}/${city.slug}/${business.slug}/`;
  const subject = `Listing correction: ${business.name}`;
  const body = [
    `Listing: ${business.name}`,
    `Page: ${listingUrl}`,
    "",
    "What is wrong, and what should it say?",
    "",
    "",
    "Are you the business owner, or authorised to speak for it? (yes / no)",
    "",
  ].join("\n");

  const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;

  return (
    <a className="section-link" href={href}>
      {label}
      <span aria-hidden="true"> ↗</span>
    </a>
  );
}

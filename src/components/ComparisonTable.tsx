import Link from "next/link";
import { LICENSE_STATUS_LABEL } from "@/lib/content";
import type { Business, City } from "@/lib/content";

/**
 * One trade, side by side. The point is the licence column: a number a company
 * prints is not the same thing as a number somebody has checked, and the table
 * keeps that difference visible.
 */
export function ComparisonTable({
  city,
  businesses,
}: {
  city: City;
  businesses: Business[];
}) {
  return (
    <div className="compare-wrap">
      <table className="compare">
        <caption>
          Licence numbers appear as each company publishes them. Status is shown
          only where the CSLB record has actually been read.
        </caption>
        <thead>
          <tr>
            <th scope="col">Business</th>
            <th scope="col">Based in</th>
            <th scope="col">Licence</th>
            <th scope="col">Since</th>
            <th scope="col">Works on</th>
          </tr>
        </thead>
        <tbody>
          {businesses.map((business) => (
            <tr key={business.slug}>
              <th scope="row">
                <Link
                  href={`/${city.slug}/${business.slug}/`}
                  className="compare-name"
                >
                  {business.name}
                </Link>
                <span className="compare-tag">{business.tradeLabel}</span>
              </th>
              <td>{business.neighborhood}</td>
              <td>
                {business.license ? (
                  <>
                    <span className="compare-lic">
                      {business.license.classes.length
                        ? `${business.license.classes.join(" · ")} · `
                        : ""}
                      {business.license.numbers.join(" / ") ||
                        business.license.published}
                    </span>
                    <span
                      className={`lic-status lic-${business.license.status}`}
                    >
                      {LICENSE_STATUS_LABEL[business.license.status]}
                    </span>
                  </>
                ) : (
                  <span className="muted">None published</span>
                )}
              </td>
              <td>{business.founded ?? "—"}</td>
              <td>{business.services.slice(0, 3).join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

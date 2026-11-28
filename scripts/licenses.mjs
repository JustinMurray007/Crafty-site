#!/usr/bin/env node
/**
 * Licence checking workflow.
 *
 * The CSLB's public data portal refuses automated requests (its WAF returns 503
 * to form posts from non-browser clients), so this script does not pretend to
 * scrape it. Instead it gives you the exact lookup URL for every number and
 * writes the answers back into the content files.
 *
 *   node scripts/licenses.mjs report
 *       Prints one line per business: slug, published licence, CSLB lookup URL.
 *
 *   node scripts/licenses.mjs apply answers.csv
 *       answers.csv has the header  slug,status,expires,checked,source
 *       status is one of: active | expired | not-found | not-required
 *       expires and checked are ISO dates (YYYY-MM-DD) or empty.
 *
 * Nothing is written unless a row has an explicit status, so a half-finished
 * pass cannot quietly mark a licence as checked.
 */
import fs from "node:fs";
import path from "node:path";

const DIR = path.join(process.cwd(), "content", "businesses");
const LOOKUP =
  "https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/CheckLicense.aspx";

const VALID = new Set(["active", "expired", "not-found", "not-required"]);

function files() {
  return fs
    .readdirSync(DIR)
    .flatMap((city) =>
      fs
        .readdirSync(path.join(DIR, city))
        .filter((file) => file.endsWith(".json"))
        .map((file) => ({ city, file, full: path.join(DIR, city, file) })),
    );
}

function report() {
  const rows = [];
  for (const { city, file, full } of files()) {
    const business = JSON.parse(fs.readFileSync(full, "utf8"));
    if (!business.license) {
      rows.push(
        `${city}/${business.slug}\t(no licence published)\t—`,
      );
      continue;
    }
    const numbers = business.license.numbers ?? [];
    const status = business.license.status ?? "unchecked";
    const links = numbers.length
      ? numbers.map((n) => `${LOOKUP}?LicNum=${n}`).join(" ")
      : "—";
    rows.push(`${city}/${business.slug}\t${business.license.published}\t${status}\t${links}`);
  }
  console.log("city/slug\tpublished\tstatus\tlookup");
  console.log(rows.join("\n"));
  console.log(
    `\n${rows.length} listings. Copy the answers into answers.csv and run: node scripts/licenses.mjs apply answers.csv`,
  );
}

function apply(csvPath) {
  const text = fs.readFileSync(csvPath, "utf8");
  const [header, ...lines] = text.trim().split(/\r?\n/);
  const columns = header.split(",").map((column) => column.trim());
  if (!columns.includes("slug") || !columns.includes("status")) {
    throw new Error("CSV needs at least slug and status columns");
  }

  const bySlug = new Map();
  for (const line of lines) {
    if (!line.trim()) continue;
    const cells = line.split(",").map((cell) => cell.trim());
    const row = Object.fromEntries(columns.map((column, index) => [column, cells[index] ?? ""]));
    if (!VALID.has(row.status)) {
      throw new Error(`Unknown status "${row.status}" for ${row.slug}`);
    }
    bySlug.set(row.slug, row);
  }

  let changed = 0;
  for (const { full } of files()) {
    const business = JSON.parse(fs.readFileSync(full, "utf8"));
    const row = bySlug.get(business.slug);
    if (!row || !business.license) continue;

    business.license.status = row.status;
    business.license.checked = row.checked || new Date().toISOString().slice(0, 10);
    business.license.expires = row.expires || null;
    business.license.source = row.source || "CSLB Instant License Check";
    fs.writeFileSync(full, `${JSON.stringify(business, null, 2)}\n`);
    changed += 1;
    console.log(`updated ${business.slug} -> ${row.status}`);
  }
  console.log(`${changed} listings updated.`);
}

const [mode, arg] = process.argv.slice(2);
if (mode === "apply") {
  if (!arg) throw new Error("Pass the CSV path: node scripts/licenses.mjs apply answers.csv");
  apply(arg);
} else {
  report();
}

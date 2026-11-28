"use client";

import { useMemo, useState } from "react";

type Variant = "light" | "dark" | "minimal";
type Format = "html" | "markdown";
type CopyState = "idle" | "copied" | "error";

const VARIANTS: { id: Variant; label: string }[] = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "minimal", label: "Minimal" },
];

const ACCENT = "#a4552b";
const INK = "#2e2016";
const PAPER = "#f3e8d3";
const MUTED = "#836b52";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function badgeSvg(variant: Variant, cityName: string): string {
  const city = escapeXml(cityName);

  const palette =
    variant === "dark"
      ? { bg: INK, border: "#4a3423", title: PAPER, sub: "#c3ae8f", markFill: PAPER, glyph: INK }
      : variant === "minimal"
        ? { bg: "none", border: "none", title: INK, sub: MUTED, markFill: "none", glyph: INK }
        : { bg: "#fbf5e7", border: "#b99f77", title: INK, sub: MUTED, markFill: INK, glyph: PAPER };

  const box =
    variant === "minimal"
      ? `<rect x="0" y="0" width="3" height="68" rx="1.5" fill="${ACCENT}"/>`
      : `<rect x="0.5" y="0.5" width="247" height="67" rx="9" fill="${palette.bg}" stroke="${palette.border}"/>`;

  const mark =
    variant === "minimal"
      ? ""
      : `<g transform="translate(15 14)">
          <rect width="40" height="40" rx="9" fill="${palette.markFill}"/>
          <path d="M11 29 29 11M11 11l9 9M20 20l9 9" fill="none" stroke="${palette.glyph}" stroke-width="2.2" stroke-linecap="round"/>
        </g>`;

  const textX = variant === "minimal" ? 18 : 69;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="248" height="68" viewBox="0 0 248 68" role="img" aria-label="Featured in craftbuildcreate, ${city}">`,
    box,
    mark,
    `<text x="${textX}" y="27" font-family="ui-sans-serif, -apple-system, Helvetica, Arial, sans-serif" font-size="8.5" letter-spacing="1.8" fill="${palette.sub}">FEATURED IN</text>`,
    `<text x="${textX}" y="45" font-family="Georgia, 'Times New Roman', serif" font-size="17" font-weight="700" letter-spacing="-0.4" fill="${palette.title}">craftbuildcreate</text>`,
    `<text x="${textX}" y="56" font-family="ui-sans-serif, -apple-system, Helvetica, Arial, sans-serif" font-size="8" letter-spacing="0.5" fill="${palette.sub}">${city} · independent builder directory</text>`,
    `</svg>`,
  ].join("");
}

function htmlSnippet(svg: string, href: string): string {
  return [
    `<a href="${href}" target="_blank" rel="noopener">`,
    "  " + svg,
    "</a>",
  ].join("\n");
}

export function BadgeGenerator({
  href,
  cityName,
  businessName,
}: {
  href: string;
  cityName: string;
  businessName: string;
}) {
  const [variant, setVariant] = useState<Variant>("light");
  const [format, setFormat] = useState<Format>("html");
  const [status, setStatus] = useState<CopyState>("idle");

  const svg = useMemo(() => badgeSvg(variant, cityName), [variant, cityName]);

  const code = useMemo(() => {
    if (format === "html") return htmlSnippet(svg, href);
    return `[![Featured in craftbuildcreate](${href})](${href})`;
  }, [format, svg, href]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="badge-studio">
      <div className="segmented" role="group" aria-label="Badge style">
        {VARIANTS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={variant === option.id}
            onClick={() => setVariant(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* The SVG is generated from static content in this file, never user input. */}
      <div className="badge-preview" dangerouslySetInnerHTML={{ __html: svg }} />

      <div className="segmented" role="group" aria-label="Code format">
        <button
          type="button"
          aria-pressed={format === "html"}
          onClick={() => setFormat("html")}
        >
          HTML
        </button>
        <button
          type="button"
          aria-pressed={format === "markdown"}
          onClick={() => setFormat("markdown")}
        >
          Markdown
        </button>
      </div>

      <label className="small" htmlFor="badge-code">
        {format === "html"
          ? `Self-contained SVG for ${businessName}. Paste it anywhere — no image hosting needed.`
          : "Plain-text link for Markdown, newsletters and email signatures."}
      </label>

      <textarea
        id="badge-code"
        className="badge-code"
        value={code}
        readOnly
        rows={format === "html" ? 6 : 3}
        spellCheck={false}
        onFocus={(event) => event.currentTarget.select()}
      />

      <div className="badge-bar">
        <span className="small">Links to this listing on craftbuildcreate.</span>
        <button
          type="button"
          className="copy-btn"
          data-copied={status === "copied"}
          onClick={copy}
        >
          {status === "copied" ? "Copied" : status === "error" ? "Select and copy" : "Copy code"}
        </button>
      </div>
    </div>
  );
}

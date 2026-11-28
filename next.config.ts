import type { NextConfig } from "next";

/**
 * Static export for Cloudflare Pages.
 *
 * `output: "export"` writes a fully static site to `out/` — no Node server, no
 * image optimisation service. `trailingSlash` makes every route emit
 * `folder/index.html`, which is exactly what Pages serves from a directory.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  typedRoutes: false,
};

export default nextConfig;

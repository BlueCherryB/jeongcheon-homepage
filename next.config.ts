import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// The Worker is also reachable on its workers.dev hostname, which Google indexed
// as the canonical copy of the site. Send that hostname to the production
// domain and keep every workers.dev host (including preview URLs) out of search.
// Anchored: OpenNext matches host values as unanchored regexes, and preview
// hostnames (e.g. "<branch>-jeongcheon-homepage...") contain this one.
const productionWorkersDevHost = "^jeongcheon-homepage\\.kchlaw0509\\.workers\\.dev$";
const productionSiteUrl = "https://jclaw.co.kr";

const nextConfig: NextConfig = {
  async redirects() {
    const fromProductionWorkersDev = {
      has: [{ type: "host" as const, value: productionWorkersDevHost }],
      missing: [{ type: "header" as const, key: "x-prerender-revalidate" }],
      permanent: true,
    };

    return [
      {
        ...fromProductionWorkersDev,
        source: "/",
        destination: `${productionSiteUrl}/`,
      },
      {
        // /api/* is excluded so webhooks (e.g. Sanity revalidation) keep working.
        // Each path segment is its own parameter: OpenNext cannot rebuild a
        // destination from a single parameter that spans several segments.
        ...fromProductionWorkersDev,
        source: "/:first((?!api(?:/|$))[^/]+)/:rest*",
        destination: `${productionSiteUrl}/:first/:rest*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "^.*\\.workers\\.dev$" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
  },
};

export default nextConfig;

if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev();
}

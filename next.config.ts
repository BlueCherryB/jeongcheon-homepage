import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// The Worker is also reachable on its workers.dev hostname, which Google indexed
// as the canonical copy of the site. Send that hostname to the production
// domain and keep every workers.dev host (including preview URLs) out of search.
// Anchored: OpenNext matches host values as unanchored regexes, and preview
// hostnames (e.g. "<branch>-jeongcheon-homepage...") contain this one.
const productionWorkersDevHost = "^jeongcheon-homepage\\.kchlaw0509\\.workers\\.dev$";
const productionSiteUrl = "https://jclaw.co.kr";

// The case board used query strings (/cases?category=criminal&page=2) until
// the category lists moved to static paths (/cases/criminal/page/2). Keys are
// the old query values; values are the new path segments.
const legacyCaseCategoryPaths = {
  criminal: "criminal",
  civil: "civil",
  family: "family",
  advisory: "other",
} as const;

function buildLegacyCaseListRedirects() {
  const pageQuery = { type: "query" as const, key: "page", value: "(?<page>[1-9]\\d*)" };
  const categoryRedirects = Object.entries(legacyCaseCategoryPaths).flatMap(
    ([queryValue, pathSegment]) => {
      const categoryQuery = { type: "query" as const, key: "category", value: queryValue };

      return [
        {
          source: "/cases",
          has: [categoryQuery, pageQuery],
          destination: `/cases/${pathSegment}/page/:page`,
          permanent: true,
        },
        {
          source: "/cases",
          has: [categoryQuery],
          destination: `/cases/${pathSegment}`,
          permanent: true,
        },
      ];
    },
  );

  return [
    ...categoryRedirects,
    {
      source: "/cases",
      has: [pageQuery],
      destination: "/cases/page/:page",
      permanent: true,
    },
  ];
}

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
      ...buildLegacyCaseListRedirects(),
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

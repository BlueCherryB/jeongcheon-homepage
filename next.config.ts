import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// The Worker is also reachable on its workers.dev hostname, which Google indexed
// as the canonical copy of the site. Send that hostname to the production
// domain and keep every workers.dev host (including preview URLs) out of search.
const productionWorkersDevHost = "jeongcheon-homepage\\.kchlaw0509\\.workers\\.dev";
const productionSiteUrl = "https://jclaw.co.kr";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // API routes are excluded so webhooks (e.g. Sanity revalidation) keep working.
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: productionWorkersDevHost }],
        missing: [{ type: "header", key: "x-prerender-revalidate" }],
        destination: `${productionSiteUrl}/:path`,
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.workers\\.dev" }],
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

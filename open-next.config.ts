import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import d1TagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

export default defineCloudflareConfig({
  // R2 stays the source of truth. The regional cache keeps a copy in the
  // Cloudflare data center closest to the visitor, so cache hits skip the R2
  // round trip. The tag cache (D1) is still checked on every hit, so Sanity
  // publishes keep invalidating pages exactly as before.
  incrementalCache: withRegionalCache(r2IncrementalCache, {
    mode: "long-lived",
  }),
  queue: doQueue,
  tagCache: d1TagCache,
  enableCacheInterception: true,
});

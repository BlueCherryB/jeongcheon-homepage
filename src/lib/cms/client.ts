import { createClient } from "@sanity/client";

import {
  sanityApiVersion,
  sanityDataset,
  sanityProjectId,
} from "@/lib/cms/env";

export const publishedSanityClient = createClient({
  projectId: sanityProjectId,
  dataset: sanityDataset,
  apiVersion: sanityApiVersion,
  // Read from the live API, not the API CDN. Revalidation runs right after a
  // Sanity publish webhook; the CDN can still return the pre-publish result for
  // a few seconds, which would be cached again and hide the new document.
  // Responses are already cached by Next.js (unstable_cache), so request
  // volume stays low.
  useCdn: false,
  perspective: "published",
});

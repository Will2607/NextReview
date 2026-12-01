// Server-side helper for an existing App Router app.
// Point `url` at a controllable origin when testing recovery.
// Native Node/tsx fetch does not apply next.revalidate / Data Cache.
//
// A 200 + valid body can populate the Data Cache (HTTP layer).
// After the 10s educational window, a later access may background-refresh.
// If that refresh fails and a warm entry exists, last-good may still be served.
// parsePosts throwing does not claim a rollback of an already stored HTTP 200.
// A previous successful retrieval is required before last-good can exist.
// 10 seconds is for drills, not a production TTL.

import { parsePosts } from "./response-validation";
import type { Post } from "./response-validation";

export type { Post };

export async function getRevalidatingPosts(
  url: string
): Promise<Post[]> {
  const response = await fetch(url, {
    next: { revalidate: 10 },
  });

  if (!response.ok) {
    throw new Error(`Request failed: HTTP ${response.status}`);
  }

  const payload: unknown = await response.json();
  return parsePosts(payload);
}

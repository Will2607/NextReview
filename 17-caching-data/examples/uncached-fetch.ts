// Server-side helper for Next.js App Router. Requires network.
// Native Node/tsx fetch does not implement the Next.js Data Cache.
// jsonplaceholder.typicode.com is a public demo API.
//
// Usage in a Server Component:
//   import { getUncachedPosts } from "./uncached-fetch";
//   const posts = await getUncachedPosts();

const POSTS_URL = "https://jsonplaceholder.typicode.com/posts";

export type Post = {
  id: number;
  title: string;
  body: string;
};

function isPost(value: unknown): value is Post {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.id === "number" &&
    typeof record.title === "string" &&
    typeof record.body === "string"
  );
}

export async function getUncachedPosts(): Promise<Post[]> {
  // Bypass the persistent Next.js Data Cache. This does not disable
  // upstream, CDN, or same-render memoization caches.
  const response = await fetch(POSTS_URL, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch posts: HTTP ${response.status}`);
  }

  const payload: unknown = await response.json();

  if (!Array.isArray(payload) || !payload.every(isPost)) {
    throw new Error("Invalid posts payload");
  }

  return payload;
}

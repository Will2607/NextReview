// Server-side helper for Next.js App Router. Requires network.
// jsonplaceholder.typicode.com is a public demo API.
// Native Node/tsx fetch does not apply next.revalidate.
//
// next.revalidate: 60 is a freshness window in seconds, not a cron.
// Later requests may reuse the Data Cache until the window elapses
// and a subsequent access triggers revalidation.
//
// Usage in a Server Component:
//   import { getPosts } from "./time-based-revalidation";
//   const posts = await getPosts();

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

export async function getPosts(): Promise<Post[]> {
  const response = await fetch(POSTS_URL, {
    next: { revalidate: 60 },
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

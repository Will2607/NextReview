// App Router Data Cache tags. Requires network (jsonplaceholder).
// invalidate* : Server Function or Route Handler only — not module
// init, Client Components, Proxy, or ordinary RSC render.
// revalidateTag(tag, "max") marks stale (SWR); it does not fetch.

import { revalidateTag } from "next/cache";

const POSTS_URL = "https://jsonplaceholder.typicode.com/posts";

export type Post = { id: number; title: string; body: string };

function isPost(value: unknown): value is Post {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "number" &&
    typeof record.title === "string" &&
    typeof record.body === "string"
  );
}

function assertPostId(id: number): void {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Post id must be a positive integer");
  }
}

async function fetchTagged(url: string, tags: string[]): Promise<unknown> {
  const response = await fetch(url, {
    cache: "force-cache",
    next: { tags },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch: HTTP ${response.status}`);
  }

  return response.json();
}

export async function getTaggedPosts(): Promise<Post[]> {
  const payload = await fetchTagged(POSTS_URL, ["posts"]);
  if (!Array.isArray(payload) || !payload.every(isPost)) {
    throw new Error("Invalid posts payload");
  }
  return payload;
}

export async function getTaggedPost(id: number): Promise<Post> {
  assertPostId(id);
  const payload = await fetchTagged(`${POSTS_URL}/${id}`, [
    "posts",
    `post:${id}`,
  ]);

  if (!isPost(payload)) {
    throw new Error("Invalid post payload");
  }
  return payload;
}

export function invalidatePosts(): void {
  revalidateTag("posts", "max");
}

export function invalidatePost(id: number): void {
  assertPostId(id);
  revalidateTag(`post:${id}`, "max");
}

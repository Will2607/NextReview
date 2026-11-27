// Server-side data access for App Router Server Components.
// A filename or comment does not enforce server-only imports.
// jsonplaceholder.typicode.com is a public demo API (requires network).
//
// Usage in a Server Component:
//   import { getPosts } from "./server-data-service";
//   const posts = await getPosts();

const POSTS_URL =
  "https://jsonplaceholder.typicode.com/posts";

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

async function readJson(url: string): Promise<unknown> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed: HTTP ${response.status}`);
  }

  return response.json();
}

export async function getPosts(): Promise<Post[]> {
  const payload = await readJson(POSTS_URL);

  if (!Array.isArray(payload) || !payload.every(isPost)) {
    throw new Error("Invalid posts payload");
  }

  return payload;
}

export async function getPost(id: number): Promise<Post> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Post id must be a positive integer");
  }

  const payload = await readJson(`${POSTS_URL}/${id}`);

  if (!isPost(payload)) {
    throw new Error("Invalid post payload");
  }

  return payload;
}

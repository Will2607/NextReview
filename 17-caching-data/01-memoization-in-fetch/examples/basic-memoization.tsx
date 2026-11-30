// Isolated async Server Component for an existing App Router app.
// jsonplaceholder.typicode.com is a public demo API (requires network).
//
// Both getPost() calls run. Matching GET fetches with the same URL
// and options may be deduplicated for this server render only.
// cache: "no-store" bypasses the persistent Data Cache; it does not
// disable render-scoped memoization.
// Identical JSON is not proof of a single upstream request.

type Post = {
  id: number;
  title: string;
  body: string;
};

const POST_URL =
  "https://jsonplaceholder.typicode.com/posts/1";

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

async function getPost(): Promise<Post> {
  const response = await fetch(POST_URL, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Failed to fetch post: HTTP ${response.status}`);
  }

  const payload: unknown = await response.json();

  if (!isPost(payload)) {
    throw new Error("Invalid post payload");
  }

  return payload;
}

export default async function BasicMemoization() {
  const first = await getPost();
  const second = await getPost();

  return (
    <article>
      <h1>{first.title}</h1>
      <p>{first.body}</p>
      <p>{second.title}</p>
    </article>
  );
}

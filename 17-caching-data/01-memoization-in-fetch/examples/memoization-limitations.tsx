// Isolated async Server Component for an existing App Router app.
// jsonplaceholder.typicode.com is a public demo API (requires network).
//
// getPost(1) and the later getPost(1) match (same URL and options).
// getPost(2) is a different resource and is not equivalent.
// Distinct URLs are not one memoized request.
// Upstream counts require origin logs; this file does not measure them.
//
// Route Handlers and standalone Node/tsx scripts are outside the
// React server-render tree, so they do not show this memoization.

type Post = {
  id: number;
  title: string;
  body: string;
};

const POSTS_URL = "https://jsonplaceholder.typicode.com/posts";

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

async function getPost(id: number): Promise<Post> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Post id must be a positive integer");
  }

  const response = await fetch(`${POSTS_URL}/${id}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch post ${id}: HTTP ${response.status}`);
  }

  const payload: unknown = await response.json();

  if (!isPost(payload)) {
    throw new Error("Invalid post payload");
  }

  return payload;
}

export default async function MemoizationLimitations() {
  const first = await getPost(1);
  const other = await getPost(2);
  const again = await getPost(1);

  return (
    <ul>
      <li>{first.title}</li>
      <li>{other.title}</li>
      <li>{again.title}</li>
    </ul>
  );
}

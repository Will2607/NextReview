// Isolated Server Components for an existing App Router app.
// jsonplaceholder.typicode.com is a public demo API (requires network).
//
// SharedDataPage
//   ├─ PostHeader  → getPost()
//   └─ PostDetails → getPost()
//
// Each component fetches independently. Eligible matching GET
// operations may share one result for this server render.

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

async function PostHeader() {
  const post = await getPost();
  return <h1>{post.title}</h1>;
}

async function PostDetails() {
  const post = await getPost();
  return <p>{post.body}</p>;
}

export default async function SharedDataPage() {
  return (
    <article>
      <PostHeader />
      <PostDetails />
    </article>
  );
}

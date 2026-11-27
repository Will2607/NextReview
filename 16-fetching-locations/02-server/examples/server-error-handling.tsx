// Isolated async Server Component. Requires network.
// HTTP/network failures: generic fallback. Unexpected errors: rethrow.
// Empty [] is success, not a hidden outage.

type Post = {
  id: number;
  title: string;
  body: string;
};

class PostsRequestError extends Error {
  constructor() {
    super("Posts request failed");
    this.name = "PostsRequestError";
  }
}

async function getPosts(): Promise<Post[]> {
  let response: Response;

  try {
    response = await fetch(
      "https://jsonplaceholder.typicode.com/posts"
    );
  } catch {
    throw new PostsRequestError();
  }

  if (!response.ok) {
    throw new PostsRequestError();
  }

  return response.json() as Promise<Post[]>;
}

export default async function ServerErrorHandling() {
  let posts: Post[];

  try {
    posts = await getPosts();
  } catch (error) {
    if (error instanceof PostsRequestError) {
      return <p>Posts are temporarily unavailable.</p>;
    }

    throw error;
  }

  if (posts.length === 0) {
    return <p>No posts found.</p>;
  }

  return (
    <ul>
      {posts.slice(0, 5).map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  );
}

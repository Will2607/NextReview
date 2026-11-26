"use client";

import { useEffect, useState } from "react";

// jsonplaceholder.typicode.com is a public demo API (requires network).
type Post = {
  id: number;
  title: string;
  body: string;
};

// The effect callback must stay synchronous so it can return cleanup.
// Nest async work in loadPosts(); void loadPosts() starts it without
// making the effect itself async.

export default function BasicClientFetch() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPosts() {
      try {
        const response = await fetch(
          "https://jsonplaceholder.typicode.com/posts"
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = (await response.json()) as Post[];

        if (!cancelled) {
          setPosts(data.slice(0, 5));
          setError(null);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Failed to load posts"
          );
        }
      }
    }

    void loadPosts();

    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return <p>Could not load posts: {error}</p>;
  }

  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  );
}

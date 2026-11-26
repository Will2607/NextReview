"use client";

import { useEffect, useState } from "react";

// jsonplaceholder.typicode.com is a public demo API (requires network).
type Post = {
  id: number;
  title: string;
  body: string;
};

type RequestState =
  | { status: "loading" }
  | { status: "success"; data: Post[] }
  | { status: "error"; message: string };

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown error";
}

export default function LoadingAndError() {
  const [state, setState] = useState<RequestState>({
    status: "loading",
  });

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
          setState({ status: "success", data: data.slice(0, 5) });
        }
      } catch (caught) {
        if (!cancelled) {
          setState({
            status: "error",
            message: getErrorMessage(caught),
          });
        }
      }
    }

    void loadPosts();

    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === "loading") {
    return <p>Loading posts...</p>;
  }

  if (state.status === "error") {
    return <p>Request failed: {state.message}</p>;
  }

  if (state.data.length === 0) {
    return <p>No posts found.</p>;
  }

  return (
    <ul>
      {state.data.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  );
}

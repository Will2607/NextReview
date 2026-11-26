"use client";

import { useState } from "react";

// jsonplaceholder.typicode.com is a public demo API (requires network).
// Fetch runs in the click handler because the user requested it.
// An effect would run on mount without that intent.

type Post = {
  id: number;
  title: string;
  body: string;
};

type RequestState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: Post[] }
  | { status: "error"; message: string };

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown error";
}

export default function EventDrivenFetch() {
  const [state, setState] = useState<RequestState>({
    status: "idle",
  });

  async function handleLoadPosts() {
    setState({ status: "loading" });

    try {
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts"
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = (await response.json()) as Post[];

      setState({ status: "success", data: data.slice(0, 3) });
    } catch (caught) {
      setState({
        status: "error",
        message: getErrorMessage(caught),
      });
    }
  }

  return (
    <section>
      <button
        type="button"
        onClick={() => {
          void handleLoadPosts();
        }}
        disabled={state.status === "loading"}
      >
        {state.status === "loading" ? "Loading..." : "Load posts"}
      </button>

      {state.status === "idle" ? <p>No request yet.</p> : null}
      {state.status === "error" ? <p>{state.message}</p> : null}

      {state.status === "success" ? (
        <ul>
          {state.data.map((post) => (
            <li key={post.id}>{post.title}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

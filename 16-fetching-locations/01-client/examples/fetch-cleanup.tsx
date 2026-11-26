"use client";

import { useEffect, useState } from "react";

// jsonplaceholder.typicode.com is a public demo API (requires network).
// Race: a slower response for an old postId must not replace a newer one
// or flip loading back after the latest request already succeeded.
// AbortController cancels the in-flight fetch when postId changes.

type Post = {
  id: number;
  title: string;
  body: string;
};

type RequestState =
  | { status: "loading" }
  | { status: "success"; data: Post }
  | { status: "error"; message: string };

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown error";
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export default function FetchCleanup() {
  const [postId, setPostId] = useState(1);
  const [state, setState] = useState<RequestState>({
    status: "loading",
  });

  useEffect(() => {
    const controller = new AbortController();

    setState({ status: "loading" });

    async function loadPost() {
      try {
        const response = await fetch(
          `https://jsonplaceholder.typicode.com/posts/${postId}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = (await response.json()) as Post;

        if (controller.signal.aborted) {
          return;
        }

        setState({ status: "success", data });
      } catch (caught) {
        if (isAbortError(caught)) {
          return;
        }

        setState({
          status: "error",
          message: getErrorMessage(caught),
        });
      }
    }

    void loadPost();

    return () => {
      controller.abort();
    };
  }, [postId]);

  return (
    <section>
      <label htmlFor="post-id">Post ID</label>
      <input
        id="post-id"
        type="number"
        min={1}
        max={100}
        value={postId}
        onChange={(event) => {
          setPostId(Number(event.target.value));
        }}
      />

      {state.status === "loading" ? <p>Loading post {postId}...</p> : null}
      {state.status === "error" ? <p>{state.message}</p> : null}
      {state.status === "success" ? <p>{state.data.title}</p> : null}
    </section>
  );
}

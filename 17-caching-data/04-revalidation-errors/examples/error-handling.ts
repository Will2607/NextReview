// Classifies HTTP failures. Does not retry. Does not map errors to [].
// Network rejects from fetch propagate unchanged.
// Show users a generic message; log status only on the server.

import { parsePosts } from "./response-validation";
import type { Post } from "./response-validation";

export type { Post };

export class UpstreamHttpError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Upstream HTTP ${status}`);
    this.name = "UpstreamHttpError";
    this.status = status;
  }
}

export async function fetchPosts(url: string): Promise<Post[]> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new UpstreamHttpError(response.status);
  }

  const payload: unknown = await response.json();
  return parsePosts(payload);
}

// Caller sketch (Server Component / Route Handler — not user-facing copy):
// try {
//   return await fetchPosts(url);
// } catch (error) {
//   if (error instanceof UpstreamHttpError) {
//     // Log error.status internally.
//   }
//   throw error;
// }

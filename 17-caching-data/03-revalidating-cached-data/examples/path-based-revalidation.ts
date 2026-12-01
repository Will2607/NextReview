// Path invalidation helpers for an existing App Router app.
// Call only from a Server Function or Route Handler — not from
// module init, Client Components, Proxy, or ordinary RSC render.
//
// revalidatePath targets a route, not every consumer of the same JSON.
// Tags (see tag-based-revalidation.ts) cover shared data across pages.
//
// Documentation only (do not run at import time):
//   revalidatePath("/dashboard", "layout");

import { revalidatePath } from "next/cache";

function assertPostId(id: number): void {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Post id must be a positive integer");
  }
}

export function invalidatePostsPage(): void {
  revalidatePath("/posts");
}

export function invalidatePostPage(id: number): void {
  assertPostId(id);
  revalidatePath(`/posts/${id}`);
}

export function invalidatePostPages(): void {
  revalidatePath("/posts/[id]", "page");
}

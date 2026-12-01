# Revalidation Strategies Comparison

Cache Components stay disabled. Data helpers belong in Server Components; invalidation helpers belong in a Server Function or an **authorized** Route Handler.

## 1. Time-based lifecycle

```text
Miss → origin → store
Within next.revalidate seconds → reuse
Later access → may serve stale while a background refresh runs
```

`next: { revalidate: 60 }` is a window, not a 60-second cron. See `time-based-revalidation.ts`.

## 2. Tag-based invalidation

```ts
fetch(url, { cache: "force-cache", next: { tags: ["posts", "post:1"] } });
revalidateTag("posts", "max"); // SWR; does not return fresh JSON
```

## 3. Path-based invalidation

```ts
revalidatePath("/posts");
revalidatePath("/posts/1");
revalidatePath("/posts/[id]", "page");
```

Route Handler: marked until the **next visit**. Server Function: the **viewed** path may refresh immediately.

## 4. `updateTag` (conceptual)

```ts
// Server Actions only — later lesson. Not a Route Handler.
// updateTag("posts"); // expire now; next read waits for fresh data
```

`revalidateTag(tag, "max")` → stale-while-revalidate. `updateTag(tag)` → read-your-own-writes.

## 5. Comparison

| | `next.revalidate` | `revalidateTag` | `revalidatePath` | `updateTag` |
| --- | --- | --- | --- | --- |
| Trigger | Elapsed interval + access | Explicit call | Explicit call | Explicit call |
| Target | That fetch entry | Tag group | One path/pattern | Tag group |
| SWR | Typical after TTL | `"max"` | Next visit / action UI | No — wait for fresh |
| Context | Server `fetch` | Server Function / Route Handler | Same | **Server Action only** |

## 6. Scenarios

- **Public catalog:** `revalidate: 60` plus `products` tags.
- **CMS publish:** webhook → authorized handler → `revalidateTag("article:slug", "max")`.
- **Editor on `/posts/42`:** path + `post:42` if the same body is on `/home`.

Live balances: `no-store`, not a long TTL.

## 7. Testing guide

1. Import `getPosts` / `getTaggedPosts` into an **existing** App Router Server Component (do not scaffold a new app).
2. Call `invalidatePosts` / `revalidatePath` only from a Server Function or a **protected** Route Handler (signed webhook / admin). Do **not** ship `GET /api/revalidate?tag=`.
3. jsonplaceholder bodies are **stable**. Unchanged JSON ≠ a cache hit or a completed revalidation.
4. Point fetch at an origin **you log**. Watch request counts before/after the interval and after invalidation. Change the origin payload to see SWR vs fresh.
5. Prefer `next build` + `next start`. `next dev` and HMR caches lie. Node/`tsx` ignore Next.js Data Cache revalidation.

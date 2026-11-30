# Request Memoization Comparison

Cache Components are disabled. Examples belong in an existing App Router Server Component tree.

## 1. Matching vs different requests

```ts
// Matching (same URL, GET, equivalent options)
fetch(url, { cache: "no-store" });
fetch(url, { cache: "no-store" });

// Different resources — not equivalent
fetch("https://jsonplaceholder.typicode.com/posts/1");
fetch("https://jsonplaceholder.typicode.com/posts/2");
```

## 2. Lifecycle (one incoming request)

```text
Render starts → first eligible GET → upstream
             → matching GET reuses that result
Render ends  → memoization scope is discarded
```

A later browser visit starts a **new** scope. Data Cache / origin caches are separate.

## 3. Request Memoization vs Data Cache

| | Memoization | Data Cache |
| --- | --- | --- |
| Deduplicates matching `fetch` in one render | Yes | Not its job |
| Survives across requests | No | When opted in |
| Needs revalidation of its own table | No | Freshness is a later topic |
| `no-store` | Still may memoize | Bypassed |

## 4. `no-store` is not “no memoization”

```ts
await fetch(url, { cache: "no-store" });
```

Persistent Data Cache: skipped. Same-render matching GETs: may still share one upstream trip. Next render: new scope.

## 5. Independent Server Components

```text
SharedDataPage
  ├─ PostHeader  → getPost()  // title
  └─ PostDetails → getPost()  // body
```

Each component owns its fetch. Eligible matching GETs may share a result without prop drilling. See `shared-data-fetching.tsx`.

## 6. Route Handlers

A Route Handler is an HTTP function, not a React render. Do **not** expect the same automatic fetch memoization. Other caching can still apply.

## 7. Testing guide

1. Temporarily copy a `.tsx` example into an existing `app/` route (do not scaffold a new app).
2. `node` / `tsx` use platform `fetch`. They **do not** reproduce React render-scoped memoization.
3. jsonplaceholder often returns a stable body. Matching JSON ≠ one upstream request.
4. `console.log` before `fetch` counts **function calls**, not HTTP.
5. Point `getPost()` at a **local origin you control** and log each incoming request.
6. Prefer `next build` + `next start`. `next dev` HMR / Server Components HMR cache can reuse bodies even for `no-store`.

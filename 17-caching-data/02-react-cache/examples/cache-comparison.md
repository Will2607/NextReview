# React Cache Comparison

Cache Components stay disabled. Examples belong in an existing App Router Server Component tree.

## 1. Primitive arguments

```ts
getCachedProduct(1); // miss
getCachedProduct(1); // hit (Object.is)
getCachedProduct(2); // miss
```

## 2. Object reference identity

```ts
getCachedProduct({ id: 1 });
getCachedProduct({ id: 1 }); // miss — two literals

const query = { id: 1 };
getCachedProduct(query);
getCachedProduct(query); // hit — same reference
```

React does not deep-compare argument objects.

## 3. Separate wrappers

```ts
const a = cache(findProductById);
const b = cache(findProductById);
// a(1) and b(1) do not share a table
```

Export **one** `getCachedProduct` from `cached-data-service.ts`.

## 4. Error memoization

```ts
await getCachedProduct(999); // throws / rejects
await getCachedProduct(999); // same failure reused in this request
```

A later server request starts empty. This is not a retry API.

## 5. Mechanism comparison

| | `cache()` | Fetch memoization | Data Cache | `"use cache"` | `useMemo()` |
| --- | --- | --- | --- | --- | --- |
| Kind | Explicit fn wrap | Automatic GET `fetch` | Persistent data | Cache Components | Hook |
| Scope | One server request | One server render | Across requests | Configured lifecycle | One component instance |
| Key | Wrapper + `Object.is` args | URL / method / options | Fetch identity | Cache Components rules | Dep array |
| Non-`fetch` work | Yes | No | Via other APIs | Yes (when enabled) | Computations |

## 6. Architectural use cases

- **Product details:** header and price call `getCachedProduct(1)`.
- **Account dashboard:** one snapshot per authorized request (not auth itself).
- **CMS SDK:** several components call `getPage(slug)` once per request.

Skip `cache()` for cheap one-shot reads and for writes.

## 7. Testing guide

1. Copy the TSX files into an existing `app/` route. Keep `shared-cached-function.tsx` next to `cached-data-service.ts` so `./cached-data-service` still resolves (or adjust the import path together).
2. Watch the **server terminal** for `findProductById` logs from `basic-react-cache.tsx`. That counts **original** executions.
3. `node` / `tsx` have no RSC cache context. Calling `getCachedProduct` there does not prove React memoization (React docs: calls outside components may skip the cache).
4. Trigger **two** independent HTTP requests to the route. Each should be a new React cache scope.
5. Static prerender can run the tree at `next build`, so logs may appear at build time rather than on each visit.

For request-time checks in an app with Cache Components off, a **temporary** route may use:

```ts
export const dynamic = "force-dynamic";
```

Do not put that export in this repo’s config, and do not scaffold a new Next.js app.

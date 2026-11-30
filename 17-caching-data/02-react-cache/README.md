# React Cache

`cache()` from React wraps a function and returns a **memoized** version of it. In Server Components it reuses results of **equivalent calls within one server request**. It is **not** a hook, **not** a persistent store, and **not** the Next.js `"use cache"` directive. Cache Components stay disabled in this lesson.

```ts
import { cache } from "react";
```

Use it when the work is **not** an automatically memoized native `fetch`: database queries, ORM calls, CMS SDKs, internal services, expensive transforms.

## 1. Overview

Request-scoped memoization: matching calls in **this** React server request can share one execution. The next incoming request starts a **new** cache. That is different from the Next.js Data Cache, which can persist across requests when you opt in.

## 2. Basic Syntax

```ts
import { cache } from "react";

const getProduct = cache(async (id: number) => {
  return findProductById(id);
});
```

`cache(fn)` returns a new function. A **miss** runs `fn`. A **hit** (same wrapper, `Object.is`-equal arguments) reuses the stored value or Promise. Sync and async `fn` are both valid. Do not call this from Client Components as if it were `useMemo`.

## 3. How React Cache Works

```text
Server request starts
  → getProduct(1) miss → run original fn → store result
  → getProduct(1) hit  → reuse result
Server request ends → React cache scope ends
```

For async work, matching calls can share the **same Promise** (pending, fulfilled, or rejected). That is not a task scheduler and does not make unrelated work concurrent.

## 4. Cache Lifetime and Scope

**Request A:** two `getProduct(1)` calls can run the repository once in that scope.

**Request B:** `getProduct(1)` again — empty table, possible second execution.

`cache()` does **not** provide app-wide storage, TTL, cross-request persistence, a distributed cache, or invalidation APIs. The Node process can stay up for hours; the React cache still **resets per server request**. A module-level `const Map` would leak across users and requests. `cache()` is not that Map.

## 5. Function Identity

Every `cache()` call creates a **separate** memoized function:

```ts
const getProductA = cache(findProduct);
const getProductB = cache(findProduct);
```

They wrap the same `findProduct` but **do not share** a table.

Define the wrapper **once at module level**, export it from a data-access module, import **that** function everywhere. Recreating `cache(fn)` inside a component gives each render its own empty table.

## 6. Argument Identity

React compares arguments with **`Object.is`**. No deep equality.

```ts
getProduct(1); // miss
getProduct(1); // hit
getProduct(2); // miss — different primitive
```

```ts
getProduct({ id: 1 });
getProduct({ id: 1 }); // miss — two object literals
```

```ts
const query = { id: 1 };
getProduct(query);
getProduct(query); // hit — same reference
```

Prefer primitives (`getProduct(1)`) when they identify the record. New object/array literals on every call prevent hits.

## 7. Memoization of Asynchronous Results

```ts
const getProducts = cache(async () => {
  return retrieveProducts();
});
```

The stored value may be a **Promise**. Matching calls reuse that Promise instead of starting a second `retrieveProducts()`. **Invoking** the wrapper is not the same as **running** the original operation.

## 8. Error Memoization

Failures are memoized too. If `getProduct(999)` throws (or its Promise rejects), a later `getProduct(999)` in the **same** request can see the **same** error. React does not retry. `cache()` is not a retry library; you still handle errors. The next server request is a clean scope.

This is not Next.js revalidation-error handling (later lesson).

## 9. Using Cache with Server Components

```text
ProductPage
  ├─ ProductHeader  → getCachedProduct(1)
  └─ ProductDetails → getCachedProduct(1)
```

Both import the **same** memoized function. Benefits: independent retrieval, less prop drilling, a shared snapshot for that request, fewer repository hits, UI kept out of the data module. Memoization does not replace a coherent component tree.

## 10. React Cache and Data Access Services

```text
Server Components → memoized getCachedProduct → repository / ORM / DB
```

This lesson uses an **async in-memory** catalog, not a real database.

Wrapping a function whose only job is an eligible native `fetch` is often redundant (fetch is already memoized). `cache()` still pays off when the wrapper **also** validates, maps, or joins after I/O.

## 11. React Cache vs Fetch Memoization

| | Fetch memoization | `cache()` |
| --- | --- | --- |
| Activation | Automatic for eligible GET `fetch` | Explicit wrap |
| Key | HTTP URL / method / relevant options | Function identity + `Object.is` args |
| Work | Native `fetch` | Any suitable server function |
| Scope | React server render | React server request |

Use `cache()` when there is no `fetch` (or when extra work around I/O must be shared).

## 12. React Cache vs Next.js Data Cache

| | `cache()` | Data Cache |
| --- | --- | --- |
| Purpose | Deduplicate function work | Persist fetched data |
| Activation | Wrap with `cache()` | e.g. `force-cache` on server `fetch` |
| Scope | One React server request | Across requests (host-dependent) |
| Lifetime | Until that request ends | Policy / eviction |
| Cross-request reuse | No | Possible |
| Matching | Wrapper + arguments | Request identity |
| Revalidation | N/A | Later lesson |
| Typical use | ORM / SDK / CPU in one tree | Stable public HTTP data |

`cache()` **alone** does not persist across incoming requests.

## 13. React Cache vs `"use cache"`

`import { cache } from "react"` — request-scoped **function** memoization.

`"use cache"` — Cache Components (Next.js). Different lifecycle; can cache functions, components, or routes when enabled. Do not enable `cacheComponents`, and do not use `cacheLife` / `cacheTag` here.

## 14. React Cache vs `useMemo`

`cache()`: Server Components; shared across the **request** for that wrapper.

`useMemo()`: a **hook**; memoizes a calculation for **one component instance** between renders, using a dependency array.

Different problems. This lesson does not implement `useMemo`.

## 15. Limitations

- Needs a React cache **context** (Server Component tree). Calls **outside** rendering may run `fn` without reading/writing that table.
- `node` / `tsx` do not reproduce RSC memoization.
- No TTL, no cross-request store, no automatic retries.
- Separate wrappers → separate tables.
- New object args → misses.
- Exporting `cache(fn)` from a module does **not** make results globally persistent.

Do not build a custom cache Map “for production.”

## 16. Professional Use Cases

1. **Product details** — header and body both load product `1` from a repository.
2. **Account dashboard** (conceptual) — several components need one account snapshot in an already-authorized request. `cache()` is not authentication.
3. **CMS SDK** — several components call the same expensive `getPage(slug)`.

Skip `cache()` for cheap one-shot helpers, calls that **must** differ, and **mutations** (writes, transactions). Memoizing a `INSERT` can drop a second intended write.

## 17. Best Practices and Common Mistakes

Export one wrapper; prefer primitive ids; keep `cache()` in the data layer; never wrap writes; assume `Object.is`; treat hits as **immutable snapshots**; handle memoized errors; do not use this for auth; measure repository logs, not wrapper calls.

```ts
// Incorrect: cache() inside the component — new table every render
// const getProduct = cache(findProductById);

// Incorrect: two literals are not one key
// getProduct({ id: 1 }); getProduct({ id: 1 });

// Incorrect: treating module-level cache() as a process-wide store
```

## 18. Key Takeaways

1. `cache(fn)` memoizes **that** wrapper’s results for equivalent arguments.
2. The table lives for **one React server request**, then is discarded.
3. Two `cache(fn)` calls are two caches; export one module-level wrapper.
4. Arguments match with `Object.is`, not deep equality.
5. Async hits reuse the **same Promise**, including a rejected one.
6. Errors are memoized; they are not retried.
7. Shared data-access modules let sibling Server Components share a snapshot.
8. Fetch memoization is automatic HTTP dedupe; Data Cache can persist; `"use cache"` is Cache Components; `useMemo` is a client/instance hook.
9. Outside the RSC cache context (Node, Route Handler-only scripts, module init), do not expect this memoization.

## 19. References

- [React `cache`](https://react.dev/reference/react/cache)
- [React `useMemo`](https://react.dev/reference/react/useMemo)
- [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data)
- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Caching without Cache Components](https://nextjs.org/docs/app/guides/caching-without-cache-components)
- [`use cache`](https://nextjs.org/docs/app/api-reference/directives/use-cache)

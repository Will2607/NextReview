# Memoization in Fetch

Request memoization reuses the result of an **equivalent** operation inside a **single execution scope**. In Next.js App Router, eligible `fetch` calls in the React Server Component tree can be **automatically deduplicated during one server render**. Multiple `getPost()` invocations do not necessarily mean multiple upstream HTTP requests. The mechanism is automatic, render-scoped, and **not** a persistent cross-request cache. Examples assume **Cache Components are disabled**. Use **absolute URLs** on the server.

## 1. Overview

```text
ProductPage
  ├─ ProductDetails → fetch("https://api.example.com/products/1")
  └─ ProductSummary → fetch("https://api.example.com/products/1")
```

Without deduplication, two upstream requests may run. With request memoization, matching eligible calls can share one result for that render.

## 2. Memoization Fundamentals

| Term | Meaning |
| --- | --- |
| Invocation | The function ran (`getPost()` was called). |
| Request identity | What makes two `fetch` calls “the same” (URL, method, relevant options). |
| Memoized result | The shared outcome of the first matching operation. |
| Deduplication | Skipping a second upstream trip for an equivalent in-flight or completed call. |

Memoization is **not** ordinary caching. Caching stores data across a defined lifetime and storage layer. Memoization collapses **repeated equivalent work inside one render**. Arbitrary `async` functions, ORM calls, and third-party clients are **not** automatically memoized. Do not build a custom memoization helper for this lesson.

## 3. How Request Memoization Works

```text
Server render starts
  → First eligible fetch → no memoized match → upstream request
  → Later matching fetch calls reuse that result (including in-flight)
Server render completes → memoization scope ends
```

The first match starts retrieval. Later equivalents can share it. In-flight calls may join the same work. A **separate incoming request** has a **separate scope**. Memoization does not imply that all fetches run at once; sequencing vs parallelism is a later topic.

## 4. Request Identity

Matching depends on factors such as **URL**, **method**, and **relevant `fetch` options**. Do not assume every Fetch API field is part of an undocumented key.

Matching:

```ts
fetch(url);
fetch(url);
```

Different resources or query strings are different requests:

```ts
fetch("https://api.example.com/products/1");
fetch("https://api.example.com/products/2");
fetch("https://api.example.com/products?page=1");
fetch("https://api.example.com/products?page=2");
```

Different headers usually mean different semantics:

```ts
fetch(url, { headers: { "Accept-Language": "en" } });
fetch(url, { headers: { "Accept-Language": "es" } });
```

Do not invent a cache-key generator. If two calls are not equivalent, do not expect a shared result.

## 5. HTTP Method Limitations

Examples in this lesson use **GET**. Current Next.js `fetch` docs describe automatic memoization for `GET` with the same URL and options. Some documentation also lists **HEAD** as eligible. Treat that as version-specific wording, not a guarantee for every runtime.

Do **not** treat mutations as automatically deduplicated:

- `POST`, `PUT`, `PATCH`, `DELETE`

Two `POST` calls that create orders are two operations. Deduplicating them would drop a create. This lesson does not execute mutations or teach HTTP idempotency.

## 6. Memoization in Server Components

Eligible `fetch` calls can be memoized inside the **React server-rendering tree**. Relevant locations **may** include Server Components, pages, layouts, `generateMetadata`, and `generateStaticParams`. Reuse only happens when calls share the **applicable rendering scope**. Build-time work, metadata, and unrelated requests do **not** share one global bag of memoized fetches.

Two independent Server Components can each call `getPost()`. That supports **component autonomy** and less prop drilling. Memoization does not replace a clear data-access layer.

## 7. Memoization Lifetime

**Render A:** `ProductDetails` and `ProductSummary` both request product `1`. Matching GET fetches may share one upstream trip.

**Render B:** the same component requests product `1` again. A **new memoization scope** exists. The origin may be contacted again unless another layer (Data Cache, CDN, origin cache) supplies the body.

Because the table lives only for the render, request memoization does **not** need persistent invalidation or revalidation APIs.

## 8. Memoization vs Data Cache

| | Request Memoization | Data Cache |
| --- | --- | --- |
| Purpose | Deduplicate matching `fetch` in one render | Reuse fetched data by cache policy |
| Scope | Current server render | Across requests (when opted in) |
| Lifetime | Until that render ends | Until stale, evicted, or policy says otherwise |
| Persistence | No independent store | May persist (host-dependent) |
| Automatic | Yes, for eligible GET fetches | Opt-in in Next.js 16 (`force-cache`, etc.) |
| Cross-request reuse | No | Possible |
| Revalidation | Not applicable on its own | Freshness is a later lesson |
| Typical use | Shared reads in one tree | Stable public data across traffic |

They **coexist**: `no-store` can still memoize in-render; `force-cache` can memoize in-render **and** hit the Data Cache across requests.

## 9. Memoization with `no-store`

```ts
const response = await fetch(url, { cache: "no-store" });
```

`no-store` bypasses the **persistent Data Cache**. It does **not** turn off render-scoped memoization.

```text
Render A: fetch(url, { cache: "no-store" }) twice → matching calls may share one trip
Render B: a new eligible fetch → new scope (no memoized result from A)
```

That split makes `no-store` a good way to study memoization without relying on stored Data Cache entries.

## 10. Memoization with `force-cache`

```ts
fetch(url, { cache: "force-cache" });
```

Memoization can still collapse matching work **during this render**. The Data Cache may additionally return a stored body **across requests**. Do not add `revalidate`, tags, `cacheLife`, or `"use cache"` here.

## 11. Route Handler Limitations

Route Handlers are **outside** the React component tree. Do not assume the same render-scoped `fetch` memoization there.

```text
Server Component → React render → eligible request memoization
Route Handler    → HTTP endpoint → no automatic React render memoization
```

Other caches (Data Cache, HTTP, your own store) may still apply. This lesson does not add a Route Handler.

## 12. Other Limitations and Opting Out

Do not assume automatic `fetch` memoization for: browser `fetch`, standalone Node/`tsx`, database/ORM calls, other HTTP clients, a later server request, or calls with different semantics.

Passing an `AbortSignal` is a **documented opt-out** of fetch memoization in relevant Next.js implementations:

```ts
const { signal } = new AbortController();
fetch(url, { signal });
```

That `signal` is for **opting out of memoization** (and can also cancel). Do not equate “I passed a signal” with “I cancelled the request,” and do not opt out without a reason.

## 13. Memoization and React `cache()`

**Automatic fetch memoization** covers eligible `fetch` calls.

**`cache()` from React** can memoize supported **function** results in a server render (DB, ORM, CMS SDK, expensive CPU). It is the next roadmap topic. Do not import it here. It is **not** the Next.js `"use cache"` directive (Cache Components).

## 14. Architectural Use Cases

- **Product details:** `ProductHeader` and `ProductInformation` each fetch the same product. Components stay independent; matching GETs may share a trip.
- **Dashboard (conceptual):** `AccountSummary` and `AccountDetails` fetch the same account. Do not treat memoization as auth or as a safe shared **persistent** cache of personalized data.
- **Metadata:** `generateMetadata()` and the page both load an article. If they share the rendering scope, eligible fetches may reuse work.

Benefits: less prop drilling, reusable `getX()` helpers, less redundant origin traffic, cleaner composition. Memoization does **not** excuse a tangled tree.

## 15. Development vs Production

HMR, Server Components HMR cache, prerendering, client prefetch, and the Data Cache can hide what the origin saw. **Identical JSON is not a memoization proof.** `console.log` before `fetch` counts **invocations**, not upstream HTTP. Instrument a **controlled origin** (request logs). Prefer a production build of an **existing** App Router app. Do not scaffold a new project.

## 16. Best Practices and Common Mistakes

Keep equivalent requests identical; prefer one `getPost()` helper. Do not vary headers/options without meaning to. Do not confuse memoization with Data Cache, mutations, Route Handlers, or Node scripts. Do not use it as a security boundary. Measure origin traffic.

```ts
// Incorrect: assuming two POST creates are one memoized operation
// await fetch(ordersUrl, { method: "POST", body });

// Incorrect: expecting Route Handler fetches to share React render memoization

// Incorrect: treating console.log-before-fetch as an upstream request count
```

## 17. Key Takeaways

1. Eligible GET `fetch` calls with the same URL and options can be deduplicated automatically in one server render.
2. Identity is URL, method, and relevant options—not “the same helper name.”
3. The memoization table dies when that render ends; the next request is a new scope.
4. Pages, layouts, and nested Server Components can share eligible fetches without prop drilling.
5. Mutations are not automatically deduplicated; GET is the documented focus (HEAD appears in some docs).
6. Data Cache persists across requests when opted in; memoization does not.
7. `no-store` skips the Data Cache and can still memoize in-render.
8. Route Handlers are not in the React tree; do not assume this memoization there.
9. Shared `getX()` functions plus consistent options reduce accidental key drift.
10. Prove deduplication with origin logs in production-like Next.js, not with `tsx` or matching JSON.

## 18. References

- [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data) (current App Router)
- [Caching without Cache Components](https://nextjs.org/docs/app/guides/caching-without-cache-components) (current, no Cache Components)
- [`fetch`](https://nextjs.org/docs/app/api-reference/functions/fetch) (current: GET, same URL/options, render pass; Route Handlers excluded)
- [Caching (v15)](https://nextjs.org/docs/15/app/guides/caching) (version-specific; GET, and elsewhere GET or HEAD)
- [`serverComponentsHmrCache`](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverComponentsHmrCache)

Do not apply Next.js 13/14 default-cache stories to Next.js 16.

# Caching Data

Caching stores a previously retrieved result so later work can skip the original source. It can reduce latency, origin load, and cost, at the expense of freshness. This lesson covers the **Next.js Data Cache** through the extended **server-side `fetch` API**. Examples assume **Cache Components are not enabled**. Do not treat Next.js 13/14 “fetch is cached by default” tutorials as current Next.js 16 behavior.

## 1. Overview

```text
Application → Check cache
  ├─ Cache hit  → Return cached data
  └─ Cache miss → Data source → Store result → Return data
```

A **hit** avoids the source. A **miss** pays I/O, then may store the result. Caching is a trade-off, not an automatic win: extra keys, invalidation, and consistency failures can outweigh the savings.

## 2. Fundamental Cache Concepts

| Term | Meaning |
| --- | --- |
| Cache entry | Stored result plus metadata (key, freshness). |
| Cache key | Identity of an entry. For Next.js `fetch`, URL, method, headers, and body. |
| Cache hit | A matching **fresh** entry is returned. |
| Cache miss | No usable entry; the source is contacted. |
| Cache lifetime | How long an entry is considered fresh. |
| Fresh | Still valid for reuse under the policy. |
| Stale | Past its freshness lifetime; not a safe reuse without a defined refresh rule. |
| Invalidation | Deliberate removal or refresh after a known change. |
| Eviction | Removal due to capacity, TTL implementation, or storage policy. |

**Expiration** is “this entry is no longer fresh.” **Eviction** is “this entry is gone.” An expired entry may still occupy storage; an evicted entry cannot be served even if it would have been fresh. Detailed revalidation is a later lesson.

## 3. Why Caching Matters

Benefits: fewer upstream HTTP and database round-trips, lower p95 latency under repeat traffic, and smaller origin bills.

Costs: stale catalogs, harder debugging (“which layer served this?”), inconsistent views across regions, mis-scoped keys, and accidental sharing of personalized payloads.

Measure origin traffic and user-visible freshness before claiming a win.

## 4. Caching Layers in Next.js

Traditional App Router model (**without** Cache Components):

| Mechanism | Purpose | Typical Scope |
| --- | --- | --- |
| Request Memoization | Deduplicate matching requests | Render pass |
| Data Cache | Reuse fetched data | Across requests |
| Full Route Cache | Reuse rendered route output | Server |
| Router Cache | Reuse route segment data | Client |

This lesson focuses on the **Data Cache**. Caching **JSON/data** is not the same as caching **rendered HTML**. Memoization, Full Route Cache, and Router Cache are not taught here.

## 5. Next.js Data Cache

On the server, Next.js extends `fetch` so a request can opt into a **persistent** data cache:

```text
Server Component → Next.js extended fetch → Data Cache → External data source
```

A **fresh matching entry** can be reused across later requests, skipping the origin. A miss (or stale match, under `force-cache`) fetches, then may write the result. Persistence and sharing depend on the host (local disk vs platform cache). Entries are **not** immortal: eviction, deploys, and storage limits apply.

This is not the browser HTTP cache, not a module-level variable, not React request memoization, and not a database query cache.

## 6. Default Fetch Behavior

Next.js 16 documents the default as **auto no cache**. That phrase describes framework behavior; it is **not** a `cache` option you pass.

**Caching into the persistent Data Cache is opt-in.** A plain `fetch(url)` is not a guaranteed Data Cache write.

Related but separate: a route may still be **statically prerendered**. During `next build`, Next.js may fetch once because the route is prerendered. In development, the same default typically hits the remote on each request. **Request-time APIs** (`cookies`, `headers`, search params, and similar) can switch the route to per-request fetching. Data caching and route prerendering influence each other; they are not the same switch.

## 7. Explicit Caching with `force-cache`

```ts
const response = await fetch(url, { cache: "force-cache" });
```

1. Next.js looks up the Data Cache (match: URL, method, headers, body).
2. A matching **fresh** entry may be returned (hit).
3. Missing or stale → fetch the origin.
4. A successful result can update the Data Cache (docs: typically HTTP 200).

Fit: public product copy, country catalogs, reference tables, editorial lists that tolerate staleness. Do not add `next.revalidate` here.

## 8. Uncached Fetching with `no-store`

```ts
const response = await fetch(url, { cache: "no-store" });
```

The request **bypasses the persistent Next.js Data Cache**. Whenever that `fetch` runs, Next.js contacts the origin.

Fit: live inventory, transaction status, operational gauges, account payloads, anything with a hard freshness SLA.

`no-store` does **not** mean: the upstream has no cache, a CDN cannot cache the origin response, or duplicate `fetch` calls in the **same render** cannot be memoized. Memoization is a later topic.

## 9. `force-cache` vs `no-store`

```ts
await fetch(url, { cache: "force-cache" });
await fetch(url, { cache: "no-store" });
```

| | `force-cache` | `no-store` |
| --- | --- | --- |
| Data Cache | Read/write | Bypass |
| Freshness | Until stale/evicted | As of that fetch |
| Upstream calls | Reduced on hits | Every execution of that fetch |
| Latency | Often lower on hits | Pays origin RTT |
| Origin load | Lower under repeat traffic | Higher |
| Use | Stable public data | Live or user-specific data |
| Risks | Stale shared content; key mistakes | Cost and origin pressure |
| Personalized data | Unsafe if the key is shared | Starting point; not auth |

Explicit policies document **intent**. Implicit defaults hide whether you meant “build-time snapshot” or “always live.”

## 10. Caching vs Memoization

**Data caching:** reuse across **requests**, according to policy and storage.

**Request memoization:** skip a second matching retrieval **inside one execution** (one render pass).

Request A: layout and page both load product `42` → memoization can collapse those two calls. Request B, later, another user loads `42` → only a **Data Cache** hit (if opted in) can reuse work from A. Same URL, different reuse windows. Do not implement `cache()` from React here.

## 11. Data Freshness and Consistency

| Need | Typical bias |
| --- | --- |
| Product description | Cached copy is often acceptable. |
| Inventory count | Prefer fresher data; stale stock sells air. |
| Bank balance | Strict freshness and access controls. |

Faster responses and cheaper origins usually mean **eventual consistency**: replicas and cache entries may lag the source of truth. Pick the policy from the **business** invariant, not from what is convenient to code. Time-based and on-demand revalidation are later lessons.

## 12. Cache Scope and Personalized Data

| Kind | Reuse |
| --- | --- |
| Public | Safe to share across users when the payload is identical. |
| Personalized | Tied to a user or account; a shared key is a leak. |
| Sensitive | Needs authn/authz; caching is secondary. |

Scenario (documentation only): User A’s account JSON is stored under a key that does not include A’s identity. User B’s request hits that entry and sees A’s data. That is an architectural security flaw, not a “cache performance feature.”

`no-store` does not authenticate anyone. Handling Sensitive Data is a separate roadmap topic.

## 13. Cache Components in Next.js 16

Next.js 16 adds a **Cache Components** model, enabled with `cacheComponents: true` (not configured in this repo). Conceptually it introduces `"use cache"`, `cacheLife`, and `cacheTag` so **functions and components**—not only individual HTTP `fetch` calls—can be cached explicitly.

That model is **not** what `cached-fetch.ts` / `uncached-fetch.ts` demonstrate. Those files use the traditional `fetch` `cache` option against the Data Cache.

## 14. Development vs Production

Local `next dev` is a poor oracle:

- **HMR cache** can reuse Server Component `fetch` results, including `no-store` and default auto-no-cache, until navigation or a full reload.
- Production `next build` may prerender and fetch once for static routes.
- Unchanged JSON does **not** prove a Data Cache hit; the API may simply return the same body.
- Confirm with **origin logs** or platform cache instrumentation.

Do not conclude `no-store` is broken because a hot reload showed the same posts.

## 15. Architectural Decision Framework

| Scenario | Potential Policy |
| --- | --- |
| Public product catalog | `force-cache` |
| Public reference data | `force-cache` |
| Live inventory | `no-store` |
| Transaction status | `no-store` |
| Personalized account data | `no-store` as a starting point |
| Frequently updated public content | Depends on freshness requirements |

Starting points, not laws. Some of these later need revalidation instead of a permanent `force-cache` or a permanent `no-store`.

## 16. Best Practices and Common Mistakes

- Set `cache` on purpose; match freshness to the product, not to habit.
- Do not share cached personalized payloads; do not confuse Data Cache with HTML/route cache.
- Do not assume every server `fetch` is persisted, or that entries live forever.
- Verify in a production build; check `response.ok`; fail loudly; measure origin traffic.

```ts
// Incorrect: assuming a default fetch writes the persistent Data Cache
// await fetch(url);

// Incorrect: force-caching account JSON under a user-agnostic key
// await fetch("https://api.example.com/me", { cache: "force-cache" });

// Incorrect: treating identical JSON as proof of a cache hit
```

## 17. Key Takeaways

1. Caching trades origin work for possible staleness; it is not free performance.
2. Hits reuse a fresh entry; misses (and many stale cases) hit the source.
3. Next.js 16 Data Cache via `fetch` is **opt-in**; default is auto no cache, not a passable option.
4. `force-cache` reads/writes the Data Cache; `no-store` bypasses it when that fetch executes.
5. Prerendering a route is not the same as persisting a Data Cache entry.
6. Memoization reuses work **inside one render**; the Data Cache reuses work **across requests**.
7. Shared keys plus personalized bodies are a data leak; `no-store` is not authorization.
8. Cache Components (`"use cache"`, `cacheLife`, `cacheTag`) are a different, optional Next.js 16 model.
9. Dev HMR can mask `no-store`; confirm with origin telemetry in production-like builds.

## 18. References

- [fetch](https://nextjs.org/docs/app/api-reference/functions/fetch)
- [Caching without Cache Components](https://nextjs.org/docs/app/guides/caching-without-cache-components)
- [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data)
- [cacheComponents](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents)
- [`use cache`](https://nextjs.org/docs/app/api-reference/directives/use-cache)

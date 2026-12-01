# Revalidating Cached Data

**Caching** stores and reuses data. **Revalidation** refreshes or invalidates that stored data so the app can stay fast without keeping stale payloads forever. Freshness, latency, origin load, consistency, and business SLAs pull in different directions: a 60-second catalog lag may be fine; a posted CMS article often should not wait for a timer. Examples assume **Cache Components are disabled**.

## 1. Overview

Cached entries age. Revalidation is how you bound that age—by time, or by an explicit event—without giving up cache hits on the hot path.

## 2. Revalidation Strategies

| | Time-based | On-demand |
| --- | --- | --- |
| Trigger | Access after an interval | Mutation, CMS publish, webhook |
| Freshness | Bounded lag | Event-driven |
| Predictability | Clock-like, not a cron | Depends on the event |
| Origin load | Periodic on traffic | Spikes when you invalidate |
| Complexity | `next.revalidate` | Tags/paths + a server caller |
| Typical use | Public catalogs | Editorial / admin updates |

Apps often use **both**: a safety interval plus tags for known writes.

## 3. Time-Based Revalidation

```ts
const response = await fetch(url, {
  next: { revalidate: 60 },
});
```

`revalidate` is **seconds**. It is **not** a scheduler that polls every 60s.

```text
Miss → fetch → store
Within 60s → reuse
After 60s, next access → may serve stale + revalidate in the background
Success → later requests see the new entry
```

Revalidation is generally **access-triggered**. This lesson does not add cron jobs.

## 4. Configuring `next.revalidate`

| Value | Meaning |
| --- | --- |
| `60` | Finite freshness window (seconds). |
| `0` | No persistent Data Cache reuse for that fetch. |
| `false` | No time-based expiry; eviction/invalidation still apply. |

`cache: "force-cache"` persists without a time bound unless you also set a lifetime. `cache: "no-store"` bypasses the Data Cache. **Do not combine** `no-store` with a positive `revalidate`—Next.js treats that as conflicting and **ignores both** (warning in development):

```ts
// Incorrect: not “cached and uncached”
// fetch(url, { cache: "no-store", next: { revalidate: 60 } });
```

## 5. Stale-While-Revalidate

```text
T=0   retrieve and cache (fresh)
T=30  reuse
T=60  interval elapsed
T=75  a request hits the stale entry → may serve it while a background fetch runs
later  updated entry is available
```

Timing depends on traffic, host cache, render mode, and origin RTT. Benefit: fast cached HTML/JSON. Cost: a window of **stale** content. Failed revalidation is the next lesson.

## 6. Route-Level Revalidation

```ts
export const revalidate = 60;
```

In the traditional App Router model this sets a **default** interval for a page or layout. Per-`fetch` `next.revalidate` is separate; a **lower** fetch interval can tighten the whole static route. The **lowest** applicable segment interval can drive regeneration. Individual fetch policy and whether the route is static still matter. No extra route files in this lesson.

## 7. On-Demand Revalidation

Timers miss “editor just published.” CMS writes, product copy edits, category changes, docs updates, and external webhooks should **invalidate** related entries. Invalidation **marks** data; it does **not** by itself fetch every tagged URL. The next access (or a Server Function refresh of the viewed path) retrieves.

Two tools: **tags** (data identity) and **paths** (route identity).

## 8. Cache Tags

```ts
const response = await fetch(url, {
  cache: "force-cache",
  next: { tags: ["products"] },
});
```

Tags are **logical labels** (case-sensitive): `products`, `product:42`, `category:electronics`. Many entries can share a tag; one entry can have many tags. A **cache key** identifies an operation (URL, method, headers, body). A **tag** groups keys for later invalidation. Tags are not keys.

## 9. `revalidateTag`

```ts
import { revalidateTag } from "next/cache";

revalidateTag("products", "max");
```

The recommended `"max"` profile **marks matching entries stale**. The next request uses stale-while-revalidate: stale may be served while a refresh runs. `revalidateTag` does **not** fetch every match, does **not** return new JSON, and may affect **every route** that used the tag.

**Context:** Server Functions and Route Handlers only. Not ordinary Server Component render, Client Components, or Proxy.

The one-argument form `revalidateTag("products")` is **deprecated** in Next.js 16 (legacy immediate expire). Use two arguments in all executable examples.

## 10. Tag Granularity

```ts
next: { tags: ["products", "product:42"] }
```

`products` is a **broad** blast radius (list + many details). `product:42` is **narrow**. Broader tags: simpler invalidation, more origin work, more accidental inconsistency. Narrower tags: more naming discipline, less thrash. Prefer predictable names; do not invalidate the whole app after every save.

## 11. `revalidatePath`

```ts
import { revalidatePath } from "next/cache";

revalidatePath("/products");
revalidatePath("/products/42");
revalidatePath("/products/[id]", "page");
revalidatePath("/dashboard", "layout");
```

Literal URLs omit `type`. Dynamic patterns **require** `"page"` or `"layout"`. A layout invalidation includes nested layouts and pages under that segment.

**Route Handler:** the path is marked; work runs on the **next visit**. **Server Function:** if the user is viewing that path, the UI **may** refresh immediately. This does **not** refresh every other route that happened to fetch the same JSON. Client Router Cache details are **version-dependent**.

## 12. `revalidateTag` vs `revalidatePath`

Product `42` is on `/products`, `/products/42`, and `/home`, all tagged `product:42`. Invalidating **only** `/products/42` leaves the home and list stale. Invalidating the **tag** covers shared data. Combine when you need both data-level expiry and a specific route refresh.

| | `revalidateTag` | `revalidatePath` |
| --- | --- | --- |
| Target | Tagged Data Cache entries | A page/layout path |
| Cross-route data | Yes, same tag | No — other routes keep their cache |
| Granularity | Tag design | URL or pattern |
| Typical use | Shared entities | One screen |
| Context | Server Function / Route Handler | Same |
| Stale window | `"max"` → SWR | Path marked; next visit regenerates |

## 13. `updateTag` in Next.js 16

```ts
// Documentation only — Server Actions (later lesson). Do not run this here.
// import { updateTag } from "next/cache";
// updateTag("products");
```

`updateTag` **immediately expires** tagged entries. The next read **waits for fresh data** (read-your-own-writes). Contrast `revalidateTag("products", "max")` (SWR). **`updateTag` is Server Actions only**—not Route Handlers, Client Components, Proxy, or ordinary render.

## 14. Cache Components Context

Next.js 16 can enable Cache Components (`"use cache"`, `cacheLife`, `cacheTag`). Those describe **function/component** lifetime and tags. This lesson’s examples use **traditional `fetch` Data Cache** options. Do not set `cacheComponents` or implement `cacheLife` / `cacheTag`.

## 15. Architectural Decision Framework

| Scenario | Starting point |
| --- | --- |
| Public product catalog | Time-based and/or tags |
| CMS article publish | Tag-based |
| One page copy change | Path-based |
| Same product on many pages | Tag-based |
| User must see their write | `updateTag` in a Server Action |
| Live transaction status | `no-store`, not a long TTL |

Guidelines, not laws. Weigh acceptable staleness, update rate, blast radius, origin cost, UX, and consistency.

## 16. Security and Operational Considerations

Do not expose a public `?tag=` revalidation Route Handler. Unsigned webhooks enable cache thrash, origin storms, and bill shock. Restrict callers, verify event sources, allowlist tags/paths, never accept arbitrary user-supplied targets, and watch origin QPS. This lesson does not add auth or a production endpoint.

## 17. Development and Production

`next dev` HMR, prerendering, client navigation, platform caches, and upstream HTTP caches distort what you see. Identical jsonplaceholder JSON **does not** prove a revalidation. Use a **production build**, a **controlled origin** with request logs, and **changing** payloads. `tsx` / Node `fetch` is not Next.js revalidation.

## 18. Best Practices and Common Mistakes

Pick intervals from the product, not habit. Name tags on purpose; avoid `revalidatePath("/", "layout")` as a default. Use `revalidateTag(tag, "max")`. Invalidation ≠ immediate fetch. `updateTag` only in Server Actions. Protect webhooks. Do not mix `no-store` with `revalidate`. Do not confuse React `cache()` with the Data Cache.

```ts
// Incorrect: deprecated one-argument revalidateTag
// revalidateTag("products");

// Incorrect: updateTag in a Route Handler
// updateTag("products");
```

## 19. Key Takeaways

1. Time-based `next.revalidate` bounds freshness; it is not a 60s cron.
2. On-demand invalidation reacts to real writes (CMS, admin, webhooks).
3. After the interval, Next.js may serve **stale** while refreshing (SWR).
4. Tags group Data Cache entries; they are not fetch keys.
5. `revalidatePath` is route-scoped and does not update every consumer of the same JSON.
6. Next.js 16: `revalidateTag(tag, "max")`; the one-arg form is deprecated.
7. `updateTag` expires immediately and is **Server Action–only**.
8. Tag width is a consistency vs origin-load trade-off.
9. Confirm with origin logs and mutating sources, not stable demo JSON.

## 20. References

- [Caching without Cache Components](https://nextjs.org/docs/app/guides/caching-without-cache-components)
- [`fetch`](https://nextjs.org/docs/app/api-reference/functions/fetch)
- [`revalidateTag`](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)
- [`revalidatePath`](https://nextjs.org/docs/app/api-reference/functions/revalidatePath)
- [`updateTag`](https://nextjs.org/docs/app/api-reference/functions/updateTag)
- [Revalidating](https://nextjs.org/docs/app/getting-started/revalidating) — **Cache Components** model; not this lesson’s `fetch` examples

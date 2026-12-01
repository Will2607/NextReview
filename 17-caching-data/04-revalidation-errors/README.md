# Revalidation Errors

A **revalidation error** is a failed attempt to **refresh** an entry that already exists. The origin may be down, slow, or return unusable data. That is different from a **cold** first fetch that never populated the cache, and from a **successful** refresh that replaces the stored body. When a usable last-known-good entry exists, Next.js can keep serving it while a later request tries again—resilience, not a retry product. Cache Components stay disabled.

## 1. Overview

| Outcome | Meaning |
| --- | --- |
| Initial fetch failure | No warm entry; the user may hit `error.tsx`. |
| Background revalidation failure | Refresh failed; previous data **may** still be served. |
| Successful revalidation | The cache now holds a newer successful response. |

Do not retell time-based vs tag vs path APIs here; this lesson is **what happens when refresh fails**.

## 2. Revalidation Failure Lifecycle

```text
Miss → origin OK → cache populated
Interval elapses → next access → background refresh
Upstream failure → previous entry can remain
Later access → another attempt
Origin OK → cache updated
```

Documented ISR behavior: if regeneration **throws**, the **last successfully generated** data can keep being served; the **next** request can try again. That assumes a **usable previous entry** and a mechanism that preserves stale data (time-based / SWR). Do **not** assume the same for every on-demand expire (`updateTag`, `{ expire: 0 }`).

## 3. Last Successful Data

**Last-known-good:** catalog v1 is cached; origin tries v2 and dies; v1 can stay up. Availability often beats a blank 500 for public copy. Trade-offs: freshness, consistency, and business risk (wrong price vs missing page). An HTTP 200 in cache is **not** domain validity—malformed JSON can still be a 200.

## 4. Cold Cache vs Warm Cache

| | Cold | Warm |
| --- | --- | --- |
| Previous data | None | Last successful entry |
| User | Error / empty route | May still see v1 |
| Error | Propagates to the render | Refresh may fail **without** taking down the page |
| Recovery | Need a first success | Later access can retry refresh |

You cannot demo stale preservation until a **successful** retrieval has populated the cache.

## 5. Types of Revalidation Failures

| Stage | Examples |
| --- | --- |
| Network | Connection refused, DNS, reset |
| HTTP | 429, 500, 502, 503, 504 |
| Parse | Invalid JSON, wrong content type |
| Validation | Missing fields, wrong types, unexpected shape |

They fail at different layers. This is not a networking course.

## 6. Fetch and HTTP Errors

`fetch` **does not** reject on 4xx/5xx. It returns a `Response`. Networks **can** reject.

```ts
const response = await fetch(url, { next: { revalidate: 60 } });

if (!response.ok) {
  throw new Error(`Request failed: ${response.status}`);
}
```

Application code must throw (or otherwise fail) on `!response.ok`. Do not assume every non-2xx status is stored, skipped, or retried the same way. Docs: Data Cache typically stores **HTTP 200**.

## 7. Error Propagation

```ts
// Incorrect: failure looks like a successful empty catalog
// try { return await getProducts(); } catch { return []; }
```

Empty `[]` is a **valid** catalog. Swallowing errors hides outages and, if that `[]` is treated as success, may be **cached as truth**. Keep three cases distinct: successful empty, failed retrieval, previously cached data.

## 8. Response Validation

Transport OK ≠ HTTP 200 ≠ JSON parse OK ≠ `Post[]`. TypeScript `as Post[]` does **no** runtime check. Use `unknown` and small type guards (`parsePosts`).

**Cache vs validation:** Next.js `fetch` caching is the **HTTP response**. Work **after** `response.json()` does **not** reliably un-store a 200 already written to the Data Cache. Throwing in `parsePosts` does **not** claim a rollback of that raw entry. Caching **validated function results** is a different architecture (not implemented here).

## 9. Automatic Revalidation Retry

After a failed background refresh, a later **eligible access** can try again. That is **not** a cron, an immediate loop, exponential backoff, a guaranteed SLA, or a fleet-wide job. Host cache handlers change the details. Do not add custom retry wrappers in this lesson.

## 10. Recovery After Upstream Failure

1. v1 cached. 2. Origin down. 3. Refresh fails; v1 may remain. 4. Origin healthy again (**service recovery**). 5. A later refresh succeeds (**cache recovery**). Those two clocks are **not** the same instant.

## 11. Time-Based vs On-Demand Failures

Time-based / `revalidateTag(tag, "max")`: SWR—stale **may** be served while refresh runs; a thrown refresh can leave last-good in place (ISR docs). **Immediate expiration** (`updateTag`, deprecated one-arg `revalidateTag`): the next read may **wait** for fresh data; if that fetch fails, **do not assume** v1 is still there. `revalidatePath`, `revalidateTag`, and `updateTag` are **not** one failure model. No Server Actions in this lesson.

## 12. Graceful Degradation

Keep a **useful** app when a dependency dies. Public product copy and published articles often prefer last-good. Dashboards should **label** staleness. Payments and live inventory may **forbid** stale status. Serving stale is a **business** choice, not a default virtue. Read-only content ≠ authoritative writes.

## 13. Error Boundaries and Fallbacks

Cold miss + throw → `error.tsx` (previous Error States lesson). Warm SWR failure may **not** interrupt the cached render. Three layers: framework last-good, app fallback UI, unexpected throws. Do not leak stack traces or origin URLs to users. No `error.tsx` files here.

## 14. Observability and Monitoring

Users can look “fine” on v1 while every refresh 503s. Watch: revalidation error count, upstream status mix, fetch latency, **time since last successful refresh**, entry age, recovery time. Log operation, resource id, HTTP status, category, timestamp. Never log `Authorization`, secrets, PII, or raw sensitive bodies. A 200 HTML page ≠ a successful revalidation.

## 15. Development vs Production

HMR, prerender, client router cache, platform Data Cache, and upstream caches lie. Prefer `next build` && `next start`. jsonplaceholder is a **stable** 200—useless for recovery drills. You need a **controlled origin**: v1, 503, malformed 200, v2. Do not scaffold a new Next.js app.

## 16. Architectural Decision Framework

| Data | Stale on refresh failure? |
| --- | --- |
| Public product descriptions | Often yes |
| Published articles | Prefer availability |
| Live inventory | Cost of oversell |
| Payment status | Prefer authoritative now |
| Ops metrics | Show age |
| Account data | Freshness **and** access policy |

Guidelines: max acceptable age, blast radius, dependency SLO, availability vs consistency, how you detect recovery.

## 17. Best Practices and Common Mistakes

Check `response.ok`; validate at runtime; never map all errors to `[]`; know cold vs warm; know SWR vs expire-now; do not cache fake success; monitor last-good age; stale is not always OK; no homemade retry storms; test with a controllable origin; hide internals.

```ts
// Incorrect: treating HTTP 200 as domain-valid
// return (await response.json()) as Post[];

// Incorrect: assuming expire-now still serves v1 after a failed fetch
```

## 18. Key Takeaways

1. A revalidation error is a **failed refresh**, not necessarily a downed page.
2. Last-known-good is a **warm** cache property; cold misses have nothing to serve.
3. Networks reject; HTTP errors often do not—check `response.ok`.
4. Runtime guards catch shape bugs; they are **not** a Data Cache rollback.
5. Empty success ≠ failed fetch; do not cache `[]` as a catch-all.
6. Later **access** may retry; that is not a scheduled job.
7. SWR and immediate expire fail **differently**.
8. Stale fallback is a product decision (catalog vs payments).
9. Instrument last-successful refresh; a healthy page can hide a dead origin.

## 19. References

- [ISR](https://nextjs.org/docs/app/guides/incremental-static-regeneration) — last successful generation kept on thrown revalidation (no Cache Components)
- [Caching without Cache Components](https://nextjs.org/docs/app/guides/caching-without-cache-components) — traditional Data Cache / `next.revalidate`
- [`fetch`](https://nextjs.org/docs/app/api-reference/functions/fetch) — Next.js 16 `fetch`; HTTP 200 stored; not Next 13/14 defaults
- [`revalidateTag`](https://nextjs.org/docs/app/api-reference/functions/revalidateTag) — `"max"` SWR vs expire-now
- [Error handling](https://nextjs.org/docs/app/getting-started/error-handling) — `error.tsx` for uncaught render errors
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) — `ok` vs network reject

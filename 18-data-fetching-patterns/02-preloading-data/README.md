# Preloading Data

**Data preloading** starts retrieval **before** the current flow needs the value. Three distinct moments: **start** the async function (it returns a Promise), **wait** with `await`, **consume** the fulfilled value in UI or further logic. Preloading moves the start earlier. It does **not** make the origin faster; it removes idle time while other independent work runs. Cache Components stay disabled.

A **product details** page already has `productId` and `storeId`. It needs the product, independent store copy, and a summary. Starting `getProduct` before `await getStore` lets those I/O waits **overlap**.

## 1. Overview

**What:** initiate a load whose result is used later. **How:** keep the Promise, do other work, then `await` the same Promise. **Why:** late `await` chains invent waterfalls. **When:** inputs are already known and the result will actually be used. **Limit:** speculative I/O, extra origin load, and early rejections you must observe.

## 2. The Problem: Late Data Fetching

```ts
const store = await getStore(storeId);
const product = await getProduct(productId);
```

Both ids are known. Product does **not** need the store JSON. Product still starts only after store finishes.

```text
Without preloading

Time (ms)     0       400       900
Store         [=======]
Product               [=========]
```

Explanation: illustrative 400 + 500 = **900 ms**. That is an **avoidable waterfall** (Parallel vs Sequential): an execution dependency, not a data dependency.

## 3. Early Promise Initialization

```ts
const productPromise = getProduct(productId);
const store = await getStore(storeId);
const product = await productPromise;
```

1. Product I/O **begins**. 2. The Promise is **stored**. 3. Store I/O begins. 4. Product can continue while store runs. 5. `await productPromise` waits on the **existing** Promise. 6. Both values are ready.

`await` does not start that Promise again; it waits for settlement.

```text
With preloading

Time (ms)     0       400  500
Store         [=======]
Product       [=========]
```

Explanation: illustrative total **~500 ms** (the slower of the two), not 900 ms.

If `getProduct` **rejects** before you `await`, that is still a rejection. A Promise with **no** rejection observer can become an **unhandled rejection**. Production code must attach an observer or coordinate with `Promise.all` / `allSettled`. Preloading does **not** make unhandled rejections acceptable.

## 4. Preloading vs Parallel Fetching

**Parallel fetching** starts several independent operations so they overlap, often joined with `Promise.all`. **Preloading** starts one operation **before the consume site** (later `await`, or a child component). Same Promise machinery; different emphasis (join vs start/consume split). Equivalent overlap is **not** magically faster than `Promise.all` of the same work.

```ts
const [product, store] = await Promise.all([
  getProduct(productId),
  getStore(storeId),
]);
```

| Technique | How work is organized | When it is a good fit |
| --- | --- | --- |
| Early Promise | Start A, await unrelated B, then await A. | Parent starts a load the child will consume. |
| `Promise.all` | Start several independents, wait for all to fulfill. | Same component needs every result together. |

## 5. The Preload Pattern

`preload()` is a **helper you write**, not a Next.js fetch API.

```ts
export function preload(id: number): void {
  void getProduct(id);
}
```

`getProduct(id)` starts I/O. `void` ignores the Promise: it does **not** wait, cancel, or catch. Calling a **non-memoized** `getProduct` again can start **duplicate** I/O. A reusable preload needs a way for the later consumer to share the **same** pending Promise. In Server Components, React `cache()` is that mechanism. Executable examples do **not** discard a rejecting Promise with bare `void`.

## 6. Preloading with React `cache()`

```ts
import { cache } from "react";

export const getProduct = cache(async (id: number): Promise<Product> => {
  return findProduct(id);
});
```

Create the wrapper **once at module scope**. In a React **server render**, matching arguments reuse the stored value or **pending Promise**.

```ts
export function preloadProduct(id: number): void {
  const pendingProduct = getProduct(id);
  void pendingProduct.catch(() => {
    // Observe only. The consumer still sees the original rejection.
  });
}
```

The `.catch` prevents an unhandled rejection. It must **not** return a fake product. The cached Promise **stays rejected**. A later `await getProduct(id)` still throws. That is not recovery. If work might never be consumed, log/report according to policy—do not swallow into `[]`.

## 7. Reusing a Preloaded Operation

Parent: `preloadProduct(42)`, then independent store I/O, then `<ProductDetails id={42} />`. Child: `getProduct(42)` — **same** wrapper, **same** id, **same** RSC cache context.

```text
ProductPage Preload then Child Consume

ProductPage
    |
    +--> preloadProduct(42) → start product I/O
    |
    +--> Retrieve store information
    |
    +--> ProductDetails → getProduct(42) → reuse pending or resolved result
```

Explanation: within one supported render, the data source function should not run twice for id `42`. A **new** request is a new React cache.

## 8. Cache Identity and Lifetime

Reuse needs the **same** `cache()` function, `Object.is` arguments (primitives like `42` help), and an RSC cache context. Two `cache(fn)` calls are two tables. React `cache()` is **not** the Next.js Data Cache: no TTL, no cross-request store. Details: React Cache lesson.

## 9. Preloading with Suspense

**Preload** starts I/O. **Suspense** shows fallback UI while a child is still waiting.

```text
ProductPage
  ├─ Page heading
  ├─ Suspense fallback: Loading product...
  │     ProductDetails  (awaits the preloaded Promise)
  └─ Store information
```

Explanation: start the product Promise in the parent **without** awaiting it before returning the boundary. The child `await`s **that** Promise. If it is still pending, React may show the fallback; if already fulfilled, the fallback may never appear. Suspense does **not** start I/O, dedupe, or remove id dependencies, and it is **not** an error boundary. Preload does **not** guarantee the fallback is shown or skipped. Streaming must be checked in a real Next.js app.

## 10. Preloading vs Prefetching

| Technique | What is prepared | Typical trigger | Intended benefit |
| --- | --- | --- | --- |
| Data preloading | App data Promise (product JSON) | Parent starts I/O the child will await | Overlap with other work on **this** render |
| Route prefetching | Route payload / JS for a **possible** navigation | e.g. Next.js `Link` in viewport | Faster **next** navigation |
| Browser resource preload | Font, image, script, CSS | `<link rel="preload">` or `react-dom` `preload()` | Earlier download of **static** assets |

`react-dom`’s `preload()` is **not** your `preloadProduct` helper. This lesson does not implement route or resource hints.

## 11. Error Handling

Failures can happen before consume, if never consumed, if the memoized Promise rejects, or if independent work fails first. Bare `void promise` does **not** attach a rejection handler.

Practical approaches: (1) keep Promises and join them (`Promise.all` / `allSettled`) with handlers from the start; (2) error-aware `preloadProduct` that `.catch`es for **observation** while the consumer `await`s the **original** cached Promise. Observation must not turn failure into success. Let the consumer throw toward `error.tsx`. No fake `[]`. No retry framework here.

## 12. When Preloading Is Useful

| Scenario | Known input | Why start early | Who consumes | What wait you may cut |
| --- | --- | --- | --- | --- |
| E-commerce | `productId` | Independent of store copy | `ProductDetails` | Store I/O overlapping product I/O |
| Airline | `bookingId` after auth | Services list independent of other slices | Services panel | Other booking metadata |
| Dashboard | `accountId` | Widget will mount later in the tree | Widget Server Component | Parent composition / other widgets |
| Editorial | article slug | Metadata is a different source | Article body | Publication chrome |

Only if the payload will likely be used. Not every screen needs this.

## 13. When Preloading Is Not Appropriate

Unused speculative I/O, origin storms, extra bandwidth/memory, messier errors, or loading **before authorization**. Overlap **independent** work only. A protected booking must **not** start before auth succeeds. Auth implementation is Handling Sensitive Data (next topic).

## 14. Architectural Decision Framework

1. Are ids already known? 2. Does this call need another result? 3. Has required auth finished? 4. Will someone consume this? 5. Is there independent work to overlap? 6. Can the same Promise / `cache()` wrapper be reused? 7. Are early rejections observed? 8. Did you **measure**?

Yes on 1, 3–7 and no on 2 → preloading is a candidate. Measurement decides if it is worth the complexity.

## 15. Best Practices and Common Mistakes

Start independent I/O early when it will be consumed. Reuse the pending Promise / same `cache()` wrapper. Stable primitive args. Observe rejections. Do not skip auth. Suspense for loading UI, not for errors. Measure.

```ts
// Incorrect: late start — product waits on store though ids are known
// const store = await getStore(storeId);
// const product = await getProduct(productId);

// Incorrect: second uncached call is new I/O, not reuse
// void getProduct(id);
// const product = await getProduct(id);

// Incorrect: void does not catch
// void getProduct(id);
```

## 16. Key Takeaways

1. Preloading starts an async operation before the current code consumes its result.
2. `await` waits on a Promise; it does not start an already-created Promise again.
3. Overlap helps only when work is independent and inputs already exist.
4. A reusable preload in RSC uses one module-level `cache()` wrapper so parent and child share the pending Promise.
5. Matching function identity and arguments are required; React `cache()` is request-scoped, not a Data Cache.
6. Suspense can show fallback UI while that Promise is pending; it does not start or dedupe I/O.
7. Data preload, route prefetch, and `react-dom` `preload()` prepare different things.
8. Early rejections must be observed; `.catch` for logging must not invent successful data.
9. Speculative loads that are never consumed waste origin capacity; measure before claiming a win.

## 17. References

- [Caching without Cache Components](https://nextjs.org/docs/app/guides/caching-without-cache-components)
- [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data)
- [Prefetching](https://nextjs.org/docs/app/guides/prefetching) — **routes**, not `preloadProduct`
- [React `cache`](https://react.dev/reference/react/cache)
- [React `Suspense`](https://react.dev/reference/react/Suspense)
- [React DOM `preload`](https://react.dev/reference/react-dom/preload) — **assets**, not application JSON

## Testing guide

1. `npx tsx …/preloading-comparison.ts` — three timings and equivalent data.
2. Copy each Server Component into an **existing** App Router route (no new app).
3. `preload-with-react-cache.tsx`: server log `[Data source] Retrieving product: 1` once per supported render for id `1`. A new request may log again. `tsx` does not prove RSC memoization.
4. Suspense: `next build` then `next start`. Temporary `export const dynamic = "force-dynamic"` on that test route only (do not commit it here). Node/`tsx` cannot reproduce `cache()` or streaming.

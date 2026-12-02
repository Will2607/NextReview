# Parallel vs Sequential Data Fetching

A **fetching strategy** is how you **start and wait for** several retrievals. **Sequential** means each call starts after the previous one finishes. **Parallel** (in Next.js docs: overlapping independent requests) means you start work that does not need each other’s results, then wait once. **Mixed** means a real dependency first, then overlapping work that shares those results.

An **airline booking** page may need the booking, passengers, payment methods, and add-on services. Passengers often need `bookingId` from the booking record. Payment methods might already be keyed by a known currency or account. Map those links **before** writing `await`, or you will either break a real chain or invent a slow one.

## 1. Overview

**What:** coordination of multiple async loads. **How:** `await` in a line vs `Promise.all` / `allSettled` after starting the functions. **Why:** wait time is often the **sum** of sequential I/O, or roughly the **slowest** of overlapping I/O. **When:** more than one source, after you know which inputs already exist. **Limit:** overlapping I/O is not free CPU parallelism and can overload origins.

## 2. Sequential Data Fetching

```ts
const customer = await getCustomer(email);
const orders = await getOrders(customer.id);
```

1. `getCustomer` starts. 2. Execution **waits**. 3. `customer.id` exists. 4. `getOrders` starts with that id. 5. Both values are in hand.

That wait is a **genuine data dependency**: the order store has no email field.

```text
Sequential (genuine dependency)

Time (ms)  0           400        700
Customer   [===========]
Orders                 [========]
```

Explanation: orders cannot start at t=0; they need the id. Sequential is **correct** here—load an entity before related rows, resolve an id another service requires, or skip later calls if the first check fails. Sequential is not a smell by default.

## 3. Unnecessary Sequential Execution

```ts
const profile = await getProfile(accountId);
const notifications = await getNotifications(accountId);
```

Both already have `accountId`. Neither JSON is an input to the other. The second wait is an **execution dependency** (how the code is written), not a **data dependency** (what the domain needs). That is an **avoidable waterfall**.

## 4. Parallel Data Fetching

Start independent async work **without** awaiting each call before the next starts, then join.

```ts
const [profile, notifications] = await Promise.all([
  getProfile(accountId),
  getNotifications(accountId),
]);
```

1. Both functions **run** (each returns a Promise). 2. I/O can overlap. 3. `Promise.all` waits until **all succeed**. 4. Values come back in **input order**. 5. You render both.

`Promise.all` **coordinates** promises. It does not spawn threads. Use it for dashboard widgets, independent GETs, product copy plus unrelated reference data—when **every** result is required.

## 5. Understanding Promise.all

Starting ≠ waiting:

```ts
const profilePromise = getProfile(accountId);
const notificationsPromise = getNotifications(accountId);
const [profile, notifications] = await Promise.all([
  profilePromise,
  notificationsPromise,
]);
```

The first two lines **start** I/O. `await Promise.all` **waits**. If A finishes in 500 ms and B in 200 ms, `Promise.all([A, B])` still yields `[A result, B result]`. For independent I/O, elapsed time is often about **max(durations) plus overhead**—an approximation, not a contract.

## 6. Concurrency vs Parallelism

**Concurrency:** several operations **make progress** in overlapping time (JS can wait on I/O while other I/O is in flight). **Parallelism:** work actually runs at the same instant on separate cores/threads. Next.js calls overlapping independent fetches **parallel data fetching**. That does **not** mean `Promise.all` speeds up heavy CPU loops. No workers in this lesson.

## 7. Mixed Fetching Strategies

```ts
const booking = await getBooking(reference);
const [passengers, customer, services] = await Promise.all([
  getPassengers(booking.id),
  getCustomer(booking.customerId),
  getServices(booking.id),
]);
```

```text
Booking then Independent Follow-ups

Booking reference
       |
       v
Retrieve booking
       |
       v
Booking data available
       |
       +--> Retrieve passengers   (booking.id)
       |
       +--> Retrieve customer     (booking.customerId)
       |
       +--> Retrieve services     (booking.id)
```

Explanation: without the booking payload there is no `booking.id` / `customerId`. After that, the three calls do not need **each other**.

## 8. Request Waterfalls and Execution Time

Illustrative independent I/O: A 400 ms, B 300 ms, C 300 ms.

```text
Sequential waterfalls     ~400+300+300 = 1,000 ms
Overlapping (Promise.all) ~max(400,300,300) = 400 ms
```

Explanation: **idealized**. Latency, connection caps, origin load, rate limits, scheduling, and DB pools change the wall clock. Overlap does not make each call faster; it removes **idle waiting between** calls.

## 9. Error Handling with Promise.all

`Promise.all` is **fail-fast**: one rejection rejects the aggregate. Other input promises are **not cancelled**; they may still finish. `AbortController` can cancel **if** the underlying `fetch` (or similar) takes a `signal`—not implemented here.

Fail-fast fits when **all** results are required (no profile → no dashboard).

```ts
try {
  const [profile, orders] = await Promise.all([
    getProfile(accountId),
    getOrders(accountId),
  ]);
} catch (error) {
  // Aggregate failed. Sibling I/O may still be in flight.
  throw error;
}
```

## 10. Error Handling with Promise.allSettled

`Promise.allSettled` waits until **every** input **settles**. Each item is `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`. Narrow with `result.status === "fulfilled"`.

Dashboard: **profile** essential, **recommendations** optional. If recommendations reject, still show profile. A rejected optional call is **not** the same as `[]` (empty can be a real catalog).

## 11. Promise.all vs Promise.allSettled

| Behavior | `Promise.all` | `Promise.allSettled` |
| --- | --- | --- |
| When the aggregate settles | When every input fulfills, or as soon as one rejects | When every input has fulfilled or rejected |
| If one operation rejects | The aggregate rejects with that reason | The aggregate still fulfills; that slot is `rejected` |
| Successful results | Array of values in input order | Only on `fulfilled` items via `.value` |
| Individual failures | Not listed; one error for the group | Each rejection keeps `.reason` |
| Cancellation of siblings | Neither method cancels the other operations | Same: no automatic cancel |
| Typical business fit | All slices required (profile + orders) | Mix of required and optional (recommendations) |

## 12. Fetching in Next.js Server Components

```ts
export default async function DashboardPage() {
  const [profile, orders] = await Promise.all([
    getProfile(),
    getOrders(),
  ]);

  return <Dashboard profile={profile} orders={orders} />;
}
```

The page is `async` so it can `await` on the **server**. No `useEffect`. Start independent calls without a leftover sequential `await` between them. `await Promise.all` still blocks **this** component until the group finishes; it does not stream each widget by itself. Child Server Components plus Suspense can isolate loading UI; Suspense does **not** remove a required id wait.

## 13. When Parallel Fetching Is Not Appropriate

Overlapping work can hit rate limits, exhaust DB pools, spike memory, and keep doing I/O after a prerequisite already failed. Mutations and ordered side effects must not be shuffled. Hundreds of `Promise.all` entries can melt an origin. **Bounded concurrency** (a small cap of in-flight jobs) is the idea; this lesson does not add a scheduler library.

## 14. Architectural Decision Framework

Does B need A’s **result**? Yes → sequential for that edge. No → consider overlapping starts.

Are **all** results required? Yes → `Promise.all`. No → `allSettled` and handle each outcome.

Could the fan-out overload the origin? Yes → cap in-flight work.

Business rules and infrastructure set the cap, not a slogan that “parallel is faster.”

## 15. Best Practices and Common Mistakes

Find real dependencies first. Do not `await` independent work in a chain. Use `Promise.all` when every value is required; `allSettled` when outcomes are independent. Rejection ≠ cancel. Keep tuple order aligned with the input array. Cap fan-out. Measure; do not assume overlap always wins.

```ts
// Incorrect: artificial waterfall — both already have accountId.
// const a = await getProfile(id);
// const b = await getNotifications(id);

// Incorrect: treating allSettled rejection as empty success
// const recs = r.status === "fulfilled" ? r.value : [];

// Incorrect: assuming Promise.all abort siblings
// await Promise.all([getA(), getB()]); // getB may still finish after getA rejects
```

## 16. Key Takeaways

1. Sequential fetching starts the next operation only after the previous one completes.
2. Use sequential fetching when the next call needs a value the previous call returns.
3. An execution dependency is a wait created by `await` placement, not by the data model.
4. Overlapping independent I/O is what Next.js documents as parallel fetching; `Promise.all` joins those promises.
5. `Promise.all` preserves input order and is often limited by the slowest successful I/O, plus overhead.
6. JavaScript concurrency for I/O is not the same as multi-thread CPU parallelism.
7. Mixed fetching is sequential until ids exist, then overlapping for independent follow-ups.
8. `Promise.all` fail-fast does not cancel siblings; `allSettled` exposes each outcome without hiding failures as `[]`.
9. Unbounded `Promise.all` can overload pools and APIs; measure before claiming a speedup.

## 17. References

- [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data)
- [Learn: fetching data](https://nextjs.org/learn/dashboard-app/fetching-data)
- [`Promise.all`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)
- [`Promise.allSettled`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
- [Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)

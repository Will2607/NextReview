# Data Fetching Patterns

A **data fetching pattern** is a way of **organizing** retrieval: which data the UI needs, **where** it is loaded, **when** each request may start, which calls **depend** on others, which **component** owns the call, and how results reach JSX. It is not “use `fetch`” and not “turn the cache on.”

Three decisions that look similar but are not:

| Decision | What it answers | Example |
| --- | --- | --- |
| Fetching location | Which runtime runs the call? | Server Component vs browser `useEffect`. |
| Caching strategy | May a later visit reuse a stored result? | `force-cache` vs `no-store`. |
| Fetching pattern | In what **order and ownership** do we retrieve? | Load customer, then orders; or let each widget load its own slice. |

A product page can fetch **on the server**, **cache** the catalog, and still be slow if the page waits for reviews **before** it even starts loading the product. Location and cache did not fix a bad pattern.

## 1. Overview

**What:** a pattern names the shape of the work (central parent, child-owned, dependent chain). **How:** you list resources, inputs, and dependencies, then place `await` (or child components) accordingly. **Why:** organization drives latency, failure blast radius, and how painful the tree is to change. **When:** every time a screen needs more than one source.

## 2. Why Fetching Patterns Matter

A **customer dashboard** might need profile, recent orders, product highlights, and preferences. If orders cannot start until you have a **customer id**, that wait is real. If preferences already know the same id, waiting for orders first is an **invented** delay: extra loading time, extra coupling, and errors that look “global” because one parent `await`s everything. No pattern is always best; the dashboard’s **dependency graph** is.

## 3. Identifying Data Requirements

Before writing `getX()`, list what the **product details** UI actually shows.

| Resource | Required input | Dependency | Purpose in the UI |
| --- | --- | --- | --- |
| Product details | Product id from the route | None (id is already known) | Title, price, description |
| Seller information | Seller id | Comes from the product record | Shop name, rating |
| Related products | Product id or category | Often known from the route or product | “You may also like” |
| Customer reviews | Product id | Usually the same route id | Review list |

Read the table left to right: **input** is what the function needs; **dependency** is whether that input exists **before** any fetch. Essential vs supplementary (reviews can fail while the product still renders) belongs in error boundaries later, but you should mark it now.

## 4. Data Dependencies

A **data dependency** exists when operation B needs a value that only operation A produces.

Customer lookup by email, then orders by id:

```text
Customer Orders: Dependent Requests

Customer email
      |
      v
Retrieve customer
      |
      v
Customer ID
      |
      v
Retrieve customer orders
```

Explanation: the order API has no email field. Until `getCustomerByEmail` returns, there is no id, so `getOrdersByCustomerId` **cannot** start. That is a **genuine** dependency. An **unnecessary execution dependency** is awaiting preferences after orders even though both already have the account id. Deep sequential tactics are the next lesson; here, only name the dependency.

## 5. Independent Data Requests

**Independent** requests do not need each other’s results. The dashboard already has `accountId`. Preferences and notifications both take that id. Neither waits on the other’s JSON. Putting `await getPreferences()` before `await getNotifications()` **creates** a chain the data model does not require. Starting them together is a later topic (`Promise.all`); this lesson only forbids inventing the wait.

## 6. Request Waterfalls

A **request waterfall** is several async steps in a line so total wait is roughly the **sum** of durations.

```text
Illustrative Waterfall (not a benchmark)

Request A  400 ms
Request B  300 ms  (starts after A)
Request C  500 ms  (starts after B)

Illustrated total if fully sequential: 1,200 ms
```

Explanation: numbers are **hypothetical**. A **necessary** waterfall is A → B because B needs A’s id. An **avoidable** waterfall is A then B when both already have their inputs. Do not “optimize with parallelism” in this lesson; first **see** the chain.

## 7. Component-Level Data Fetching

App Router **Server Components** may `await` inside the component that **renders** the data.

```text
CustomerDashboard Composition

CustomerDashboard          (layout / composition only)
  ├─ CustomerProfile       retrieves profile
  ├─ CustomerOrders        retrieves recent orders
  └─ AccountPreferences    retrieves preferences
```

Explanation: each child owns its source. That cuts prop drilling and keeps “who loads orders?” next to the orders UI. It does **not** magically start all children at once. If the **parent** `await`s profile before it returns `<CustomerOrders />`, the child fetch has not even been **scheduled** yet.

## 8. Centralized vs Component-Level Fetching

**Centralized:** the parent loads (or orchestrates) data and passes props. **Component-level:** each child loads what it displays.

| Approach | How data is retrieved | Suitable scenarios |
| --- | --- | --- |
| Centralized | Parent calls data functions, then renders children with props. | Shared records, one dependency chain (product then seller), one place to reason about order. |
| Component-level | Each child calls the function for its slice. | Independent widgets (profile vs preferences), reuse of a block on other pages. |

On **product details**, centralized fits “load product, then seller from `product.sellerId`.” Reviews that only need `productId` from the URL can live in `ProductReviews`. Mixing both is normal. Neither wins universally: centralization clarifies orchestration; component-level clarifies module boundaries.

## 9. Separating Data Access from Presentation

**Data access** retrieves, validates, maps failures to thrown errors, and returns typed values. **Presentation** calls those functions and composes UI.

```text
Direct Server Data Access

Server Component
       |
       v
Data-access function  (getProduct, getOrdersByCustomerId)
       |
       v
Simulated store / real API or database
```

Explanation: a Server Component already runs on the server, so it should call `getProduct()` **directly**. HTTP to your **own** Route Handler adds a hop without changing the pattern. This is a function boundary, not a full repository framework.

## 10. Fetching Close to the Data Consumer

**Close to the consumer** means the component that **displays** reviews may call `getReviews(productId)` instead of receiving a huge props bag. If **three** children need the same product, loading it once in the parent (or a shared `getProduct` plus request memoization / React `cache()` from earlier lessons) avoids duplicate work. Memoization can collapse **eligible** duplicates; it does not invent a pattern or remove a real id dependency. Do not wrap `cache()` here.

## 11. Fetching and Rendering Are Different Concerns

**Fetching** is when/where data is obtained. **Rendering** is how HTML is produced (static vs dynamic, streaming). A tidy request graph does not freeze a route as static. **Suspense** can wrap an async child so the rest of the page paints first; it does **not** delete a required id wait and does not, by itself, parallelize fetches. Loading UI was an earlier lesson.

## 12. Error Handling Considerations

On the dashboard, **profile** may be essential (without it the page is meaningless) while **recommendations** are supplementary (the rest can stay). That choice drives whether a throw bubbles to the whole `error.tsx` or stays in a child boundary. Do not catch everything and return `[]`: empty orders can be real; a failed orders call is an outage. Error UI conventions stay in Error States.

## 13. Professional Architectural Scenarios

**A. Airline booking.** Booking record needs `bookingId` from the URL (no dependency). Passengers and add-on services typically need that **same** id once the booking exists—or nested ids from the booking payload. Independent passenger vs services calls if both already have `bookingId`; dependent if services need a passenger type from the booking.

**B. E-commerce product.** Product by route id is independent. **Seller** usually needs `sellerId` from the product → genuine waterfall. Reviews often only need `productId` → not blocked on seller.

**C. Account dashboard.** Profile, notifications, and preferences often share a **known** `accountId` (session). Suggested organization: component-level or parent that does **not** serialize independent calls. Reasoning: no function needs another’s JSON.

## 14. Decision Framework

Before coding, ask:

1. What must the UI show?
2. Are ids already on the route or session?
3. Does any call need another call’s **result**?
4. Which component actually renders each field?
5. Is the same record shared by several children?
6. Which failures should blank the **page** vs a **panel**?
7. Are we waiting only because we wrote `await` in a line?

Answers suggest centralized vs child-owned, and which waits are real. It is a checklist, not a law.

## 15. Best Practices and Common Mistakes

Map dependencies first. Do not chain independent work. Keep `getX()` free of JSX. Call server data functions directly. Fetch in the consumer unless sharing or a parent-level id chain says otherwise. Split essential vs supplementary failures. Measure before claiming “faster.”

```ts
// Incorrect: invented waterfall — both functions already have accountId.
// const prefs = await getPreferences(accountId);
// const notes = await getNotifications(accountId);

// Incorrect: hiding an orders outage as “no orders”
// try { return await getOrders(id); } catch { return []; }
```

The first is an execution dependency the domain does not have. The second makes a downed service look like an empty history.

## 16. Key Takeaways

1. A fetching pattern organizes **who** loads **what**, and **after which** other load.
2. Location and caching answer different questions than organization.
3. A data dependency is “B needs a value only A returns.”
4. Independent requests should not wait on each other just because the file is written top to bottom.
5. A waterfall is accumulated waits; some are required, some are accidental.
6. Child Server Components can load their own slice; a parent `await` can still delay them.
7. Data-access functions retrieve and validate; components render.
8. Essential vs supplementary data should drive error blast radius, not silent `[]`.

## 17. References

- [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data)
- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Backend for Frontend](https://nextjs.org/docs/app/guides/backend-for-frontend)
- [Learn: fetching data](https://nextjs.org/learn/dashboard-app/fetching-data)

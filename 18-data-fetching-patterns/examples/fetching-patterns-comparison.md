# Data Fetching Patterns Comparison

Simulated in-memory sources. Durations below are **illustrative**, not measurements.

## 1. Centralized fetching

The parent loads data and passes props. Useful when one record feeds several children, or when B needs A’s id.

## 2. Component-level fetching

```text
Account Dashboard: Child-Owned Loads

AccountDashboard
  ├─ AccountProfile      → getAccountProfile()
  └─ AccountPreferences  → getAccountPreferences()
```

Explanation: each child loads what it renders. The parent does not `await` profile before mounting preferences, so it does not **invent** a wait. React still decides when each child actually runs.

## 3. Genuine data dependencies

```text
Customer then Orders

email → getCustomerByEmail → customer.id → getOrdersByCustomerId
```

Explanation: orders are stored by `customerId`. The second function has no legal argument until the first returns. See `dependent-requests.tsx`.

## 4. Artificial execution dependencies

Awaiting notifications after preferences when **both** already have `accountId` is a wait the domain does not require.

## 5. Necessary vs avoidable waterfalls

| Kind of waterfall | How the waits are organized | When it is justified |
| --- | --- | --- |
| Necessary | Later work needs an earlier **result** (id, token, nested key). | Customer email → customer id → orders. |
| Avoidable | Later work already has its inputs but sits behind another `await`. | Preferences after orders, same account id. |

Illustrated sequential total of 400 + 300 + 500 ms = 1,200 ms is a teaching sum, not a benchmark.

## 6. Comparison table

| Pattern | How requests are organized | When to use it |
| --- | --- | --- |
| Dependent fetching | A request starts after it receives required information from another request. | Retrieving orders that require a customer identifier. |
| Independent fetching | Requests can start without waiting for each other's results. | Unrelated dashboard widgets that share a known account id. |
| Centralized fetching | A parent retrieves (or sequences) data and passes results down. | Shared product record plus seller id from that record. |
| Component-level fetching | Each component retrieves the data for its own UI. | Reusable profile / preferences panels. |

## 7. Decision example

Product details: load **product** from the route id (independent). Load **seller** with `product.sellerId` (dependent). Load **reviews** with the same route id in `ProductReviews` (close to the consumer, not blocked on seller).

## 8. Testing guide

1. With an existing `tsx` (do not install one here), import `getProducts` or `getCustomerWithOrders` and call them. You should see the in-memory catalog / Ada’s two orders. Missing email should throw; a customer with no rows should yield `[]`.
2. Copy a `.tsx` default export into an existing App Router `page.tsx`. Render: catalog names; “Ada Lovelace” and “2 order(s)”; dashboard heading plus “Email digest: weekly”.
3. Simulated `async` functions do **not** model network RTT. Do not claim waterfall timings from these files.
4. Measure real apps with server logs or tracing, not `console.time` around instant in-memory returns.

Do not scaffold a new Next.js project.

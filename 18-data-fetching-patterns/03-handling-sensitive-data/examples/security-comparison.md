# Handling Sensitive Data: Security Comparison

Fictional data only. Passing the checks below is **not** production security.

The DAL, explicit DTOs, and resource checks work together. No single import or TypeScript type replaces the others.

## 1. Unsafe vs safer retrieval

Unsafe: Server Component loads a full row and passes it to a Client Component.

Safer: DAL authorizes, then returns an explicit DTO.

Hiding a field in JSX does not help if the full record already crossed into Client Component props.

## 2. Internal record vs DTO

Internal: reference, customerId, passenger, destination, status, **fraudReviewStatus**, **internalNotes**.

DTO: reference, passengerName, destination, status.

Fraud-review and operational notes stay on the server even when the booking is authorized.

## 3. Authentication vs authorization

| Concern | What it establishes | Typical failure if skipped |
| --- | --- | --- |
| Authentication | Who the requester is (server session). | Anonymous access to private routes. |
| Authorization | Whether that identity may read **this** booking. | BOLA: customer 1 reads `AE1002`. |

## 4. `server-only` vs authorization

`server-only` keeps a **module** out of the client bundle. It does not decide if customer 1 may see `AE1002`. Authz lives in `canViewBooking` / the DAL.

## 5. Environment variables

| Variable style | Visibility | Safe contents |
| --- | --- | --- |
| `INTERNAL_API_KEY` | Server, until you return/log it | Credentials |
| `NEXT_PUBLIC_API_BASE_URL` | Inlined into browser JS | Non-secret public base URLs only |

## 6. Caching

Public catalogs may use a shared Data Cache. User bookings need identity in the cache key—or `cache: "no-store"`. `no-store` skips the Next.js Data Cache; it is not login, not DTO filtering, and not a substitute for `canViewBooking`.

## 7. Types vs runtime filtering

```ts
type BookingDTO = { reference: string; status: string };

const record = { reference: "AE1001", status: "confirmed", internalNotes: "x" };
const annotated: BookingDTO = record;
console.log("notes" in annotated); // true — keys were not removed

const dto: BookingDTO = {
  reference: record.reference,
  status: record.status,
};
console.log("notes" in dto); // false
```

## 8. React Taint APIs

Experimental. Mark an object or high-entropy string so React refuses some Client transfers. Clones and derived values may escape. Unique-value tainting is not for low-entropy PINs. Taint is not authorization and is not enabled in this repo.

## 9. Verification guide

1. `npx tsx 18-data-fetching-patterns/03-handling-sensitive-data/examples/authorization-check.ts` — expect own/support allowed; cross-customer and anonymous denied.
2. Copy `BookingPage` into an **existing** App Router Server Component. Customer 1 + `AE1001` should render four DTO fields only. Customer 1 + `AE1002` should throw the generic message (same as unknown refs).
3. Inspect the RSC/network payload: no `fraudReviewStatus`, `internalNotes`, `passwordHash`, or API keys.
4. `server-only`: in a **temporary** `"use client"` file, `import { getBookingForViewer } from "…/data-access-layer"` and run `next build`. Expect a build error. **Delete that import immediately.** Do not leave it in the repo.
5. Do not `tsx` files that `import "server-only"`. Isolated files in this repo cannot resolve that specifier; Next.js apps handle it at build time.

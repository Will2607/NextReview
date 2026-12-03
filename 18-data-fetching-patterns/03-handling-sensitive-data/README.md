# Handling Sensitive Data

**Sensitive data** is information that must not leak to the wrong party: password hashes, API keys, tokens, session ids, personal or financial details, internal account ids, confidential business notes. Sensitivity is **contextual**—a display name can be public on a profile and private in another product. Fetching **on the server** is not enough. You still need to (1) keep privileged sources off the client graph, (2) **authorize** each resource, (3) control **which fields** cross the browser boundary. Cache Components stay disabled. This is teaching architecture, not production-ready auth.

## 1. Overview

**What:** protect secrets, identities, and private records end to end. **How:** server-only modules, trusted session identity, resource checks, explicit DTOs. **Why:** browsers, RSC payloads, logs, and caches are disclosure surfaces. **When:** any user-specific or privileged load. **Limit:** examples here use fictional viewers; they do not issue sessions.

## 2. Server and Client Security Boundaries

**Server Components** may use databases, private `process.env`, internal APIs, and server auth. **Client Components** are untrusted browser (and bundler) code. They can still be **prerendered** on the server; that prerender does **not** make privileged imports in a `"use client"` file safe. Anything passed into a Client Component as props is treated as **browser-accessible**. Being a Server Component does **not** by itself prevent disclosure.

## 3. How Sensitive Data Can Reach the Client

Exposure paths: whole DB rows as props; confidential HTML; the **RSC payload** (the serialized tree React sends to the browser—including props **not** painted on screen); `NEXT_PUBLIC_` secrets; fat APIs; logs; error strings.

Fictional unsafe record:

```ts
{
  id: 1,
  name: "Demo User",
  email: "demo@example.com",
  passwordHash: "[REDACTED]",
  internalNotes: "[PRIVATE]",
}
```

If the UI only needs `name`, passing this object to a Client Component still ships hash and notes in the payload.

## 4. Server-Only Modules

```ts
import "server-only";
```

Next.js **build-fails** if that module is imported into the client graph. Use it for DB clients, internal HTTP, private env, auth helpers, privileged logic.

It is **not** authorization, encryption, or DTO filtering. Values you **return** can still serialize to the client. `"use server"` marks **Server Functions** (later lesson), not a general privacy stamp. Next.js handles `server-only` internally; this study tree has no Next.js resolve for isolated files—do not run those modules with `tsx`, and do not add a package here.

## 5. Environment Variables and Secrets

`process.env.INTERNAL_API_KEY` stays server-side **unless you send it**. `process.env.NEXT_PUBLIC_API_BASE_URL` is inlined into **browser JS** at build—never put credentials there. A private var is still leaked if returned in JSX, RSC props, or logs. Keep secrets out of git and source; read them **on demand**; do not print them. No `.env` files in this lesson.

## 6. Authentication vs Authorization

| Mechanism | Security responsibility |
| --- | --- |
| Authentication | Establishes **who** the requester is (verified server session). |
| Authorization | Decides **whether that identity** may access this resource or action. |

Airline: a logged-in customer asking for booking `AE1002` must still prove **ownership** (or another explicit grant). Authn alone is IDOR/BOLA bait. **Least privilege** and **deny-by-default**. Never trust `userId` / `role` from the browser as identity. This lesson uses a **fixture viewer** only.

## 7. Resource-Level Authorization

Customer 1 owns `AE1001`; customer 2 owns `AE1002`. Customer 1 requesting `AE1002` must be **denied** unless a named permission says otherwise. **Broken Object Level Authorization (BOLA):** knowing the id ≠ permission. Hidden buttons, nav, “is logged in”, client-supplied ids, and Proxy-only gates are **not** enough. Enforce next to the data (ownership in the query / DAL). No attack labs here.

## 8. Data Access Layer

A **DAL** is a small set of server functions between UI and stores: use trusted identity, check the resource, load permitted rows, build a DTO, fail closed.

```text
Secure data retrieval

Authenticated request
        |
        v
Data Access Layer
        |
        v
Authorization check
        |
        v
Retrieve permitted information
        |
        v
Construct safe DTO
        |
        v
Presentation / Client Component
```

Explanation: identity first, then permission, then a **new** object with only allowed fields—not the internal row.

## 9. Data Transfer Objects

A **DTO** is the shape that **crosses a boundary**. Internal `UserRecord` may hold `passwordHash`. Public `UserProfileDTO` is `{ id, name }` built with a **literal**:

```ts
function toUserProfileDTO(user: UserRecord): UserProfileDTO {
  return { id: user.id, name: user.name };
}
```

`const profile: UserProfileDTO = user` may type-check; the **runtime** object still has extra keys. `Pick`, `Omit`, assertions, and annotations are **types**, not filters.

## 10. Data Minimization

Load and ship **only** what the operation needs. Prefer fewer columns at the source **and** a DTO at the app boundary. Public profile ≠ owner email ≠ admin DTO. Authenticated ≠ entitled to admin fields.

## 11. Safe Data Transfer to Client Components

`<ClientProfile user={completeUserRecord} />` is unsafe. `<ClientProfile user={safeUserProfileDTO} />` after the DAL is the pattern. Omitting a field from JSX does **not** help if the fat object already crossed. RSC props must be **serializable**; serializable ≠ safe to disclose. Executable examples never pass internal records.

## 12. Secure Caching

**Public** data may be shared. **Private** data is identity-scoped. A shared Data Cache key that omits the user can show Customer A’s booking to B. Design key, authz, visibility, and TTL together. Conservative default for user-specific HTTP:

```ts
fetch(url, { cache: "no-store" });
```

`no-store` skips the Next.js Data Cache. It does **not** replace authn, authz, DTOs, `Cache-Control`, or upstream policy. React `cache()` is **request-scoped**, not a shared persistent store. Private data **can** be cached if scoped correctly—this lesson does not add new cache APIs.

## 13. React Taint APIs

**Experimental** (needs `experimental: { taint: true }` in Next config—**not** enabled here): `experimental_taintObjectReference` blocks that **object reference** toward Client Components; `experimental_taintUniqueValue` blocks a high-entropy secret string. Copies/clones and derived values may **not** stay tainted. Not for PINs. Not authorization. Defense in depth **after** DAL + DTOs + authz. No executable taint examples.

## 14. Secure Error Handling and Logging

Do not show tokens, hashes, headers, connection strings, bodies, or infra in the UI. Client copy: `"Unable to retrieve the requested information."` Access-denied vs unexpected 500 stay distinct internally. Log under access control. No monitoring SaaS here.

## 15. Professional Architectural Scenario

Internal booking: reference, customer id, passenger, destination, status, **fraud-review**, **ops notes**. Customer UI needs reference, passenger, destination, status. Flow: verified identity → can this viewer see this booking? → load → **new** DTO → presentation. Fraud and notes stay server-side. Payments/KYC need extra controls. No real airline.

## 16. Architectural Decision Framework

1. Public or private? 2. Identity verified on the server? 3. Authorized for **this** id? 4. Which fields are required? 5. Can the source omit the rest? 6. Could the object hit the client? 7. Could a shared cache leak it? 8. Could errors/logs leak it? 9. Are checks **server-side**?

## 17. Best Practices and Common Mistakes

Privileged I/O on the server; `server-only` on those modules; resource authz; trusted session identity; explicit DTOs; no full rows; types ≠ filters; no secrets in `NEXT_PUBLIC_`; review private cache; generic client errors; taint is extra.

```ts
// Incorrect: entire row becomes RSC/client payload
// <ClientProfile user={userRecord} />

// Incorrect: browser-supplied id is not authentication
// getBooking(reference, { id: searchParams.userId, role: "customer" })

// Incorrect: annotation does not strip runtime keys
// const dto: BookingDTO = bookingRecord;
```

## 18. Key Takeaways

1. Server execution does not by itself keep fields out of the browser.
2. Authentication identifies the requester; authorization decides access to a resource.
3. Knowing a booking reference is not permission to read it (BOLA).
4. Enforce checks in a small server DAL next to the data, using trusted identity.
5. Build DTOs with new objects; TypeScript `Pick`/`Omit` do not filter runtime data.
6. Minimize retrieval and transfer; different consumers get different DTOs.
7. `NEXT_PUBLIC_` values are client-visible; returning a private env var also leaks it.
8. Shared persistent cache of private records can leak across users; `no-store` is not authz.
9. Experimental taint APIs are optional extra guards, not a DAL substitute.

## 19. References

- [Data security](https://nextjs.org/docs/app/guides/data-security) — DAL, `server-only`, DTOs (stable guidance)
- [Authentication](https://nextjs.org/docs/app/guides/authentication)
- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [`fetch`](https://nextjs.org/docs/app/api-reference/functions/fetch) — `cache: "no-store"`
- [taint config](https://nextjs.org/docs/app/api-reference/config/next-config-js/taint) — **experimental**
- [`experimental_taintObjectReference`](https://react.dev/reference/react/experimental_taintObjectReference) — **experimental**
- [`experimental_taintUniqueValue`](https://react.dev/reference/react/experimental_taintUniqueValue) — **experimental**

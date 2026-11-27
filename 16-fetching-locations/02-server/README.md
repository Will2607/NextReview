# Server-Side Data Fetching

Server-side fetching runs **outside the browser**, typically in an async Server Component, before that tree’s HTML is produced. App Router pages and layouts are Server Components by default; they can `await` data without `"use client"`, `useEffect`, or `"use server"`. `"use server"` marks Server Actions, a later topic.

This is **not** the same as “SSR always hits the origin on every visit.” Fetching on the server names the **environment**. How often work runs (per request, at build, with a cache) is a later Caching topic. Do not assume a network round-trip on every page view.

## 1. Overview

The Next.js server (or equivalent runtime) loads data, then renders. The browser receives UI (and serializable props), not the private client, ORM, or secret used to obtain the data.

Unlike client fetching, there is no hydration wait before the first `fetch`. Unlike a classic “always SSR this page” mental model, **where** you fetch does not lock a rendering strategy.

Prefer the server when the source is private, the data is needed for first paint, or the work should not ship in the client bundle.

## 2. How It Works

```text
Browser request
→ Next.js server
→ Server Component
→ Data source
→ Data processing
→ Rendered result
```

`export default async function Page()` is valid here. `await fetch(...)` (or `await getPosts()`) runs in the same server turn as render. `useEffect` is the wrong tool: there is no browser effect phase for this tree.

Relative URLs that work in the browser (`/api/posts`) are often **wrong** on the server: there is no implicit page origin. Use an **absolute** URL for outbound HTTP.

## 3. Fetching Data from External APIs

```ts
async function getPosts(): Promise<Post[]> {
  const response = await fetch(
    "https://jsonplaceholder.typicode.com/posts"
  );

  if (!response.ok) {
    throw new Error("Failed to fetch posts");
  }

  return response.json() as Promise<Post[]>;
}
```

`fetch` does not reject on 404/500. Check `response.ok`. `as Post[]` documents intent; it does **not** validate JSON at runtime. Guard or parse if the contract can drift.

Do not pass `cache` / `next.revalidate` here; those belong to Caching Data.

## 4. Direct Data Source Access

The server can talk to databases, ORMs, internal services, HTTP APIs, and server-only SDKs. That does **not** mean every Server Component should HTTP-call **its own** Route Handler:

```text
Unnecessary:
Server Component → own Route Handler → data source

Preferred when no HTTP boundary is required:
Server Component → server data function → data source
```

A self-HTTP hop adds latency, serialization, and (in some setups) origin/build issues. Route Handlers stay appropriate when the **browser** or an external client must speak HTTP.

This lesson uses an async **in-memory** list as a stand-in for a DB/ORM. Nothing here is a real database.

## 5. Data Access Separation

Keep **presentation** (JSX, composition) apart from **access** (URL, `ok`, mapping, source errors).

```text
Server Component → getPosts() → API
```

A module such as `server-data-service.ts` can be reused by several pages and tested without rendering. That is a small function boundary, not a layered “enterprise” framework.

## 6. Error Handling

| Kind | Typical handling |
| --- | --- |
| Network (`TypeError` / failed `fetch`) | Fallback or `error.tsx` |
| HTTP (`!response.ok`) | Same: explicit failure, not `[]` |
| Invalid JSON / shape | Treat as failure |
| Empty `[]` | Success; render empty UI |
| Programmer error | Re-throw → `error.tsx` |

Do not map every failure to an empty list; that hides outages. User-facing copy should stay generic. `error.tsx` still wraps **unexpected** render failures; expected “API down” can be an in-tree fallback. This lesson does not rebuild Error States.

## 7. Security Boundaries

Private keys and DB drivers belong on the server. Importing them into a Client Component puts them in (or next to) the browser bundle.

Server execution is **not** authorization. A Server Component can still return data the wrong user must not see; that is Handling Sensitive Data later.

Anything you pass into a Client Component as props can be inspected in the browser. Hiding the **implementation** (the query) is not the same as hiding **results**.

The `server-only` package can fail the build if a server module is imported from client code. It is **not** installed here; a comment or filename does not enforce isolation.

## 8. Advantages and Trade-offs

| | Implication |
| --- | --- |
| First paint | Data can be in the first HTML |
| Client JS | No `useEffect` fetch machinery for this data |
| Private sources | Credentials and drivers stay off the client |
| HTTP | Skip a self-BFF hop when the caller is already the server |
| Server load | Origin/runtime does the I/O |
| Source latency | User waits on the server’s wait |
| Refresh | Click-to-refetch is still a client (or mutation) concern |

A good default for App Router **initial** data. Not automatically the lowest latency or the right tool after a click.

## 9. Best Practices and Common Mistakes

- Direct access when no HTTP boundary is needed; keep `getX()` out of JSX-heavy files.
- Check `response.ok`; fail loudly; return only fields the UI needs.
- Secrets on the server; do not mark the whole page `"use client"` to fetch.
- Server fetch ≠ SSR policy; server fetch ≠ “this page is authorized.”

```ts
// Incorrect: Server Component calling its own API over HTTP without need
// await fetch("http://localhost:3000/api/posts");

// Incorrect: treating HTTP errors as empty success
// return response.ok ? await response.json() : [];
```

## 10. Key Takeaways

1. Async Server Components `await` data in the server environment; no effect is required.
2. `"use server"` is not what makes a Server Component.
3. Use absolute URLs and `response.ok`; assertions are not runtime checks.
4. Prefer a server data function over a self-HTTP Route Handler hop.
5. Empty success ≠ failed request; rethrow unexpected errors toward `error.tsx`.
6. Private I/O stays server-side; returned props can still leak to the client.
7. Caching and revalidation are a separate decision from fetch location.

## 11. References

- [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data)
- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Backend for Frontend](https://nextjs.org/docs/app/guides/backend-for-frontend)
- [`fetch`](https://nextjs.org/docs/app/api-reference/functions/fetch)
- [Error handling](https://nextjs.org/docs/app/getting-started/error-handling)

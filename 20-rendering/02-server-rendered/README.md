# Server Rendering in Next.js

**Server rendering** is the server evaluating React components and producing HTML, an **RSC Payload**, or both, before or while a browser displays the route. This lesson uses the traditional App Router model with **Cache Components disabled**. These ideas describe **different axes**, not competing component types: a **Server Component** is *where* implementation runs; **static** and **dynamic** rendering are *when* a route is produced; **streaming** is *how* pieces can be delivered. Airline: a flight-details page can be a Server Component tree, statically or dynamically rendered, and still stream slow services.

## 1. Understanding Server Rendering

**What:** the server turns components into transferable UI. **How:** React evaluates Server Components, prerenders Client Component HTML where allowed, and Next.js sends HTML plus payload. **Why:** keep privileged work and large libraries off the browser graph. **When:** public schedules, private bookings, mixed pages. **Limit:** rendered output and props can still reach the client; server execution is not automatic secrecy.

Do not treat this as a repeat of generic SSR/SSG. Here the App Router composes **RSC**, **HTML generation**, **timing**, and **streaming**.

## 2. React Server Components

App Router **pages and layouts are Server Components by default**. They can run server logic, read server data sources, use private configuration, `await` in the component, render non-interactive UI, and import Client Components for interactivity.

They cannot use `useState`, `useEffect`, DOM event handlers, or `window`. Their **implementation** is not shipped as Client Component JavaScript. **Returned fields and HTML still can be.** A Server Component is **not** a security boundary for data it returns (see Handling Sensitive Data). There is **no** `"use server"` on ordinary Server Components; that directive marks **Server Functions**.

## 3. Server Components vs Server-Side Rendering

| Concept | What it names | What it does not imply |
| --- | --- | --- |
| React Server Component | Implementation runs on the server (or at build). | The route is dynamic, or that returned data is private. |
| Server-side rendering (HTML) | The server produces the initial document markup. | Only Server Components participate; Client Components can still prerender HTML. |

Static and dynamic routes can both use Server Components. A Client Component can still appear in the first HTML, then hydrate. **Server Component ≠ dynamic. Client Component ≠ browser-only first paint.**

## 4. Asynchronous Server Components

```tsx
export async function FlightDetails() {
  const flight = await getFlight(1);
  return <h2>{flight.flightNumber}</h2>;
}
```

1. The server starts evaluating the component. 2. It calls a data-access function. 3. It waits. 4. The result arrives. 5. React continues the output. `useEffect` is unnecessary: retrieval happens **during** server render, not after hydration. **`async`/`await` does not by itself make the route dynamic.** Timing still depends on request-time APIs, segment config, and caching (see Fetching Locations and Caching Data).

## 5. React Server Component Payload

```text
Document load (conceptual)

Server evaluates the tree
        |
        v
HTML (visible document) + RSC Payload + Client JS
        |
        v
Browser paints HTML, hydrates Client Components
```

Explanation: **HTML** is the initial visible document. The **RSC Payload** is a compact serialized tree: Server Component results, Client Component slots and file references, placement, and serializable props. **Client JavaScript** is the executable interactivity bundle. Next.js uses payload plus Client Component info to build first-load HTML. Later App Router navigations can fetch an **RSC response** without a full new HTML document. This is not a JSON REST API and not protocol internals.

| Transfer | Role on first load | Role on client navigation |
| --- | --- | --- |
| HTML | Fast non-interactive preview of the route. | Usually not a full document replacement. |
| RSC Payload | Reconcile Server/Client trees and props. | Update the tree without a new HTML document. |
| Client JS | Hydrate event handlers and client state. | Reuse or load chunks for interactive islands. |

## 6. Static Rendering

**Static rendering** produces route output **before** a particular visitor request needs it: at **build**, during supported static generation, or during **regeneration**. Next.js can **reuse** that HTML and payload (Full Route Cache). Use it for public airline facts, destination copy, published articles, and help pages that do **not** depend on who is asking.

**Advantages:** less repeated render work, reusable artifacts, often lower latency. **Limits:** the snapshot can be **stale** until rebuild or regeneration. **Incremental Static Regeneration** refreshes static route output on a schedule or after invalidation; it is route-output reuse, not a substitute for the Data Cache lesson.

## 7. Dynamic Rendering

**Dynamic rendering** produces the route **when a request requires it**. Use it for dashboards, private bookings, request-specific search, and live operations. Request-time APIs (`cookies()`, `headers()`, `searchParams`, `connection()`) are **async** in current Next.js.

```tsx
import { connection } from "next/server";

export async function RequestTimePage() {
  await connection();
  return <p>{new Date().toISOString()}</p>;
}
```

`connection()` **waits for an incoming request** so later work is not captured during static prerender. It is **not** a cache API. Use it when the page must differ per request even without cookies or headers. **Dynamic rendering does not mean every `fetch` is uncached**; a search page can still read shared airport copy from the Data Cache when that retrieval is eligible.

## 8. Route Segment Configuration

Export these **literals** from `page.tsx` or `layout.tsx`—not from an example component, and do not re-export them:

- `export const dynamic = "auto";` — default: stay static until something opts into request time.
- `export const dynamic = "force-dynamic";` — render per request. In this model it also treats `fetch` as `{ cache: "no-store", next: { revalidate: 0 } }`.
- `export const dynamic = "force-static";` — force prerender. `cookies()`, `headers()`, and search-param hooks **return empty values**. Do not use it to fake a logged-in user.

These options **change or disappear** when Cache Components are enabled. This study tree leaves that flag **off**. Do not edit `next.config`.

## 9. Rendering vs Caching

| Store | What it reuses | Typical question |
| --- | --- | --- |
| Data Cache | Eligible data-retrieval results (for example tagged/`force-cache` `fetch`). | Must this query hit the origin again? |
| Full Route Cache | Statically rendered **HTML + RSC Payload** for a route. | Must this route run components again? |

A dynamic flight **search** still needs the request. Shared **airport descriptions** can remain cached data. **Async components**, **render timing**, and **cache policy** are separate decisions.

## 10. Streaming

**Streaming** sends **parts** of the UI as they finish. A flight page can emit the summary immediately and stream services that wait on I/O.

```tsx
<Suspense fallback={<p>Loading services...</p>}>
  <AvailableServices />
</Suspense>
```

The **boundary** holds a slot. The **fallback** may appear while `AvailableServices` is pending. Sibling content can already be in the stream. When the promise resolves, React **replaces** the fallback. Streaming improves **perceived** loading when some UI is ready earlier; it does **not** shorten the data source. **Suspense is not an error boundary.** Proxies and browsers may buffer chunks. Details of `loading.tsx` stay in Loading and Streaming.

## 11. Static vs Dynamic vs Streaming

| Concept | What it controls | How it works | Appropriate use | Important limitation |
| --- | --- | --- | --- | --- |
| Static rendering | **When** the route is produced. | Build/regenerate HTML+payload; reuse until invalidation. | Public destination guides. | Can serve a stale snapshot. |
| Dynamic rendering | **When** the route is produced. | Evaluate on the request that needs request-time input. | Private booking views. | More server work per request. |
| Streaming | **How** results are delivered. | Send ready chunks; Suspense fills later. | Slow extras under a summary. | Does not make the origin faster; fallback may be buffered. |

You do **not** pick exactly one. A **dynamic** booking page can **stream** services. A **static** guide is still a **Server Component** tree.

## 12. Architectural Decision Framework

Public destinations: prefer static when content is shared. Private bookings: request time plus **authentication and resource authorization**. Shared airport reference: Data Cache / `force-cache` as appropriate. Slow extras: Suspense. These are **guidelines**. Weigh freshness, personalization, security, server load, UX, and origin latency. Do not ship a PNR platform from these files.

## 13. Common Mistakes and Best Practices

Distinguish RSC from HTML SSR. Prefer server retrieval for first-load data. Do not put `"use server"` on a page to “make it a Server Component.” Use request-time APIs only when the request matters. Keep secrets off props. Do not confuse static routes with cached `fetch`. Do not `force-dynamic` by habit. Do not assume `async` means request time. Wrap **pending** async UI in Suspense, not already-awaited results. Measure.

```tsx
// Incorrect: "use server" declares Server Functions, not Server Components.
// "use server";
// export default function Page() { return <p>Flight AE1002</p>; }

// Incorrect: awaiting the slow child first makes Suspense useless.
// const services = await listServices();
// return <Suspense fallback={<p>Loading services...</p>}>{services}</Suspense>;

// Incorrect: force-static empties cookies; it does not authorize a booking.
// export const dynamic = "force-static";
```

## 14. Key Takeaways

- Server Components describe **where** code runs; static and dynamic describe **when** a route is rendered; streaming describes **delivery**.
- Pages and layouts are Server Components by default; `"use server"` is for Server Functions.
- Server Component implementations are omitted from the client bundle; returned data can still reach the browser.
- Client Components can still contribute initial HTML; they are not browser-only by default.
- `async`/`await` in a Server Component does not by itself force request-time rendering.
- `connection()`, `cookies()`, `headers()`, and `searchParams` opt work into an incoming request.
- The Data Cache reuses retrieval results; the Full Route Cache reuses static HTML and RSC Payload.
- `force-dynamic` in this model also disables `fetch` caching for that segment; `force-static` must not fake request identity.
- Suspense streams unresolved UI; it is not an error boundary and does not speed up the origin.

## References

- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Caching without Cache Components](https://nextjs.org/docs/app/guides/caching-without-cache-components)
- [`connection()`](https://nextjs.org/docs/app/api-reference/functions/connection)
- [`cookies()`](https://nextjs.org/docs/app/api-reference/functions/cookies)
- [`headers()`](https://nextjs.org/docs/app/api-reference/functions/headers)
- [Route Segment Config](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config)
- [Fetching Data](https://nextjs.org/docs/app/getting-started/fetching-data)
- [Streaming (Learn)](https://nextjs.org/learn/dashboard-app/streaming)
- [React Server Components](https://react.dev/reference/rsc/server-components)
- [`Suspense`](https://react.dev/reference/react/Suspense)

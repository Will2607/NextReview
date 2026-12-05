# Server Rendering: Practical Comparison

## 1. Server Components versus SSR

| Concept | Responsibility | Typical outcome |
| --- | --- | --- |
| Server Component | Run the component implementation on the server (or at build). | Data access and non-interactive UI without shipping that source as Client JS. |
| Server-side rendering | Produce HTML on the server. | First-load markup that can include prerendered Client Components. |

A Server Component can be static or dynamic. SSR HTML is a **document** representation, not a synonym for “dynamic page.”

## 2. Server Components versus Client Components

| Component kind | Execution | Interactivity | Initial HTML |
| --- | --- | --- | --- |
| Server Component | Server / build. Default for `page.tsx`. | No `useState` / `useEffect` / DOM handlers. | Contributes RSC output that Next.js can turn into HTML. |
| Client Component | `"use client"` graph; may still prerender. | State, effects, browser APIs after hydration. | Can appear in the first HTML unless `ssr: false`. |

## 3. Static rendering versus dynamic rendering

```text
Static                              Dynamic

Build or regenerate output          Wait for an incoming request
        |                                    |
        v                                    v
Store HTML + RSC (Full Route Cache) Evaluate components for that request
        |                                    |
        v                                    v
Reuse until rebuild / ISR           Fresh per request (more server work)
```

Explanation: **timing** differs. Streaming is orthogonal and can wrap slow subtrees on a dynamic route.

## 4. Data Cache versus Full Route Cache

| Cache | Reused artifact | When it helps |
| --- | --- | --- |
| Data Cache | Eligible retrieval results (`force-cache`, revalidate, tags). | Shared airport copy on a personalized search page. |
| Full Route Cache | Whole static route HTML + RSC Payload. | Public destination guides with no request-time APIs. |

Dynamic rendering and cached **data** can coexist. `async` does not pick a cache.

## 5. Blocking rendering versus streaming

Awaiting every child in the parent **blocks** the response until the slowest call finishes. A **Suspense** boundary lets ready UI leave the server while `AvailableServices` is still pending. Streaming does not reduce the 1,500 ms simulation. Proxies or browsers may hide the fallback.

## 6. HTML versus RSC Payload

HTML is what “View Source” / `curl` show as the document. The RSC Payload is the serialized tree for React (results, Client slots, props). Client navigations may load payload **without** a new full HTML document—so compare repeated loads with **full document** requests.

## 7. Reproducible testing

Create **temporary** routes in an existing App Router app (not inside this lesson folder). Adjust imports to your tree.

`app/study/server-basic/page.tsx`

```tsx
import { FlightSummary } from "../../../20-rendering/02-server-rendered/examples/basic-server-component";

export default function Page() {
  return <FlightSummary />;
}
```

`app/study/server-async/page.tsx`

```tsx
import { AsyncFlightDetails } from "../../../20-rendering/02-server-rendered/examples/async-server-component";

export default function Page() {
  return <AsyncFlightDetails />;
}
```

`app/study/server-static/page.tsx` — do **not** call `connection()`, `cookies()`, or `headers()`.

```tsx
import { StaticRenderingExample } from "../../../20-rendering/02-server-rendered/examples/static-rendering";

export default function Page() {
  return <StaticRenderingExample />;
}
```

`app/study/server-dynamic/page.tsx`

```tsx
import { DynamicRenderingExample } from "../../../20-rendering/02-server-rendered/examples/dynamic-rendering";

export default function Page() {
  return <DynamicRenderingExample />;
}
```

`app/study/server-streaming/page.tsx`

```tsx
import { StreamingFlightPage } from "../../../20-rendering/02-server-rendered/examples/streaming-rendering";

export default function Page() {
  return <StreamingFlightPage />;
}
```

1. Run a **production** build (`next build`) and start that server. Dev mode always renders on demand and does **not** prove Full Route Cache reuse.
2. Read the route table: `○` static vs `ƒ` dynamic (labels can vary by version; use the legend printed by that build).
3. `curl -sS` `/study/server-static` twice; the ISO timestamp should match if the route is statically reused.
4. `curl -sS` `/study/server-dynamic` twice, optionally with different `Accept-Language`; timestamps should differ.
5. Inspect initial HTML for `Flight AE1002` / Madrid copy. Strings inside scripts are not proof of visible prerender.
6. `/study/server-streaming`: watch Network or `curl -N` for `Loading services...` then the list. Buffering may hide the fallback.
7. Server logs show `getFlight` / service delays on **dynamic** or uncached runs; static reuse may skip component execution.
8. Delete the `app/study/**` routes after verification.

Do not rely only on client-side `<Link>` navigations, which can reuse router state or cached payloads.
